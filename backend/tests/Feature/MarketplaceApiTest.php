<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Listing;
use App\Models\SellerShop;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MarketplaceApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['sanctum.stateful' => ['localhost:5173']]);
        $this->withHeader('Origin', 'http://localhost:5173');
    }

    public function test_public_catalog_only_returns_active_listings_and_applies_search(): void
    {
        [$seller, $category] = $this->sellerAndCategory();
        $this->listing($seller, $category, ['title' => 'Filtre Bosch', 'status' => 'active']);
        $this->listing($seller, $category, ['title' => 'Filtre masqué', 'status' => 'pending']);

        $this->getJson('/api/v1/listings?q=Bosch')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.title', 'Filtre Bosch');
    }

    public function test_seller_registration_creates_a_shop_and_returns_no_password(): void
    {
        $this->postJson('/api/v1/auth/register', [
            'name' => 'Vendeuse Test',
            'email' => 'seller@example.test',
            'phone' => '0612345678',
            'password' => 'SecurePassword123',
            'password_confirmation' => 'SecurePassword123',
            'role' => 'seller',
            'shop_name' => 'Pièces Test',
            'accepted_terms' => true,
        ])
            ->assertCreated()
            ->assertJsonPath('data.role', 'seller')
            ->assertJsonMissingPath('data.password');

        $this->assertDatabaseHas('users', ['email' => 'seller@example.test', 'role' => 'seller']);
        $this->assertDatabaseHas('seller_shops', ['name' => 'Pièces Test']);
    }

    public function test_buyer_cannot_access_seller_endpoints(): void
    {
        $buyer = User::factory()->create(['role' => 'buyer']);

        $this->actingAs($buyer)
            ->getJson('/api/v1/seller/dashboard')
            ->assertForbidden();
    }

    public function test_admin_can_publish_a_pending_listing(): void
    {
        [$seller, $category] = $this->sellerAndCategory();
        $listing = $this->listing($seller, $category, ['status' => 'pending']);
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/listings/{$listing->id}/moderation", [
                'status' => 'active',
            ])
            ->assertOk()
            ->assertJsonPath('data.status', 'active');

        $this->assertDatabaseHas('listings', [
            'id' => $listing->id,
            'moderated_by' => $admin->id,
            'status' => 'active',
        ]);
    }

    public function test_session_probe_returns_guest_without_an_authentication_error(): void
    {
        $this->getJson('/api/v1/auth/user')
            ->assertOk()
            ->assertJsonPath('data', null);
    }

    public function test_public_shop_only_exposes_active_listings(): void
    {
        [$seller, $category] = $this->sellerAndCategory();
        $this->listing($seller, $category, ['title' => 'Annonce active', 'status' => 'active']);
        $this->listing($seller, $category, ['title' => 'Annonce en attente', 'status' => 'pending']);

        $this->getJson("/api/v1/shops/{$seller->shop->slug}")
            ->assertOk()
            ->assertJsonPath('data.shop.name', 'Atelier Test')
            ->assertJsonCount(1, 'data.listings.data')
            ->assertJsonPath('data.listings.data.0.title', 'Annonce active');
    }

    public function test_public_contact_is_persisted_for_the_listing_owner(): void
    {
        [$seller, $category] = $this->sellerAndCategory();
        $listing = $this->listing($seller, $category, ['status' => 'active']);

        $this->postJson("/api/v1/listings/{$listing->id}/contact", [
            'name' => 'Acheteur Test',
            'email' => 'buyer@example.test',
            'phone' => '0612345679',
            'message' => 'Cette pièce est-elle encore disponible pour un retrait ?',
        ])->assertCreated();

        $this->assertDatabaseHas('listing_contacts', [
            'listing_id' => $listing->id,
            'sender_email' => 'buyer@example.test',
            'status' => 'new',
        ]);
    }

    public function test_seller_listing_starts_pending_moderation(): void
    {
        [$seller, $category] = $this->sellerAndCategory();

        $this->actingAs($seller)
            ->postJson('/api/v1/seller/listings', [
                'category_id' => $category->id,
                'title' => 'Alternateur neuf',
                'description' => 'Description détaillée de la pièce automobile à vendre.',
                'price' => 950,
                'condition' => 'new',
                'quantity' => 2,
                'city' => 'Casablanca',
            ])
            ->assertCreated()
            ->assertJsonPath('data.status', 'pending');

        $this->assertDatabaseHas('listings', ['title' => 'Alternateur neuf', 'status' => 'pending']);
    }

    public function test_seller_edits_requeue_a_listing_for_moderation(): void
    {
        [$seller, $category] = $this->sellerAndCategory();
        $listing = $this->listing($seller, $category, ['status' => 'active']);

        $this->actingAs($seller)
            ->putJson("/api/v1/seller/listings/{$listing->id}", [
                'category_id' => $category->id,
                'title' => 'Annonce modifiée',
                'description' => 'Une description mise à jour et suffisamment longue.',
                'price' => 150,
                'condition' => 'used',
                'quantity' => 1,
                'city' => 'Rabat',
            ])
            ->assertOk()
            ->assertJsonPath('data.status', 'pending');

        $this->assertDatabaseHas('listings', [
            'id' => $listing->id,
            'title' => 'Annonce modifiée',
            'status' => 'pending',
        ]);
    }

    public function test_seller_cannot_update_another_shop_listing(): void
    {
        [$owner, $category] = $this->sellerAndCategory();
        $listing = $this->listing($owner, $category);
        $otherSeller = User::factory()->create(['role' => 'seller']);
        SellerShop::create([
            'user_id' => $otherSeller->id,
            'name' => 'Autre boutique',
            'slug' => 'autre-boutique-'.$otherSeller->id,
        ]);

        $this->actingAs($otherSeller)
            ->deleteJson("/api/v1/seller/listings/{$listing->id}")
            ->assertNotFound();

        $this->assertDatabaseHas('listings', ['id' => $listing->id]);
    }

    public function test_favorite_is_idempotent_and_requires_authentication(): void
    {
        [$seller, $category] = $this->sellerAndCategory();
        $listing = $this->listing($seller, $category, ['status' => 'active']);

        $this->postJson("/api/v1/favorites/{$listing->id}")->assertUnauthorized();

        $buyer = User::factory()->create();
        $this->actingAs($buyer)
            ->postJson("/api/v1/favorites/{$listing->id}")
            ->assertCreated();
        $this->postJson("/api/v1/favorites/{$listing->id}")->assertCreated();
        $this->getJson('/api/v1/favorites')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.title', 'Annonce test');

        $this->assertDatabaseCount('favorites', 1);
    }

    private function sellerAndCategory(): array
    {
        $seller = User::factory()->create(['role' => 'seller']);
        SellerShop::create([
            'user_id' => $seller->id,
            'name' => 'Atelier Test',
            'slug' => 'atelier-test-'.$seller->id,
        ]);
        $category = Category::create(['name' => 'Moteur', 'slug' => 'moteur-'.$seller->id]);

        return [$seller, $category];
    }

    private function listing(User $seller, Category $category, array $attributes = []): Listing
    {
        return Listing::create([
            'seller_shop_id' => $seller->shop->id,
            'category_id' => $category->id,
            'title' => 'Annonce test',
            'slug' => 'annonce-test-'.uniqid(),
            'description' => 'Description suffisamment longue pour un test.',
            'price' => 100,
            'condition' => 'used',
            'quantity' => 1,
            'city' => 'Casablanca',
            ...$attributes,
        ]);
    }
}
