<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\ListingResource;
use App\Models\Listing;
use App\Models\ListingContact;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class SellerController extends Controller
{
    public function dashboard(Request $request)
    {
        $shop = $request->user()->shop()->firstOrFail();
        $listings = $shop->listings();

        return response()->json([
            'data' => [
                'shop' => $shop,
                'listings' => [
                    'total' => (clone $listings)->count(),
                    'pending' => (clone $listings)->where('status', 'pending')->count(),
                    'active' => (clone $listings)->where('status', 'active')->count(),
                    'unavailable' => (clone $listings)->where('status', 'unavailable')->count(),
                ],
                'new_contacts' => $shop->listings()->withCount([
                    'contacts as new_contacts_count' => fn ($query) => $query->where('status', 'new'),
                ])->get()->sum('new_contacts_count'),
            ],
        ]);
    }

    public function shop(Request $request)
    {
        return response()->json(['data' => $request->user()->shop()->firstOrFail()]);
    }

    public function updateShop(Request $request)
    {
        $shop = $request->user()->shop()->firstOrFail();
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:120'],
            'description' => ['sometimes', 'nullable', 'string', 'max:3000'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:24', 'regex:/^(?:\+212|0)[5-7]\d{8}$/'],
            'city' => ['sometimes', 'nullable', 'string', 'max:100'],
        ]);

        if (isset($validated['name']) && $validated['name'] !== $shop->name) {
            $validated['slug'] = Str::slug($validated['name']).'-'.Str::lower(Str::random(6));
        }

        $shop->update($validated);

        return response()->json(['data' => $shop->fresh()]);
    }

    public function listings(Request $request)
    {
        return ListingResource::collection(
            $request->user()->shop->listings()->with(['category', 'shop', 'images'])->latest()->paginate(24)
        );
    }

    public function storeListing(Request $request)
    {
        $validated = $this->validatedListing($request);
        $listing = DB::transaction(function () use ($request, $validated) {
            $listingData = $validated;
            unset($listingData['images']);
            $listing = $request->user()->shop()->firstOrFail()->listings()->create([
                ...$listingData,
                'slug' => Str::slug($validated['title']).'-'.Str::lower(Str::random(8)),
                'status' => 'pending',
            ]);

            $this->storeImages($request, $listing);

            return $listing;
        });

        return (new ListingResource($listing->load(['category', 'shop', 'images'])))
            ->response()
            ->setStatusCode(201);
    }

    public function updateListing(Request $request, Listing $listing)
    {
        $this->authorizeListing($request, $listing);
        $newImages = array_filter((array) $request->file('images', []));
        if ($listing->images()->count() + count($newImages) > 6) {
            throw ValidationException::withMessages([
                'images' => ['Une annonce ne peut pas contenir plus de six photos au total.'],
            ]);
        }
        $validated = $this->validatedListing($request, true);

        DB::transaction(function () use ($request, $listing, $validated) {
            $listingData = $validated;
            unset($listingData['images']);
            if (isset($listingData['title']) && $listingData['title'] !== $listing->title) {
                $listingData['slug'] = Str::slug($listingData['title']).'-'.Str::lower(Str::random(8));
            }
            $listing->update([
                ...$listingData,
                'status' => 'pending',
                'moderated_by' => null,
                'moderated_at' => null,
                'moderation_note' => null,
            ]);
            $this->storeImages($request, $listing);
        });

        return new ListingResource($listing->fresh()->load(['category', 'shop', 'images']));
    }

    public function updateListingStatus(Request $request, Listing $listing)
    {
        $this->authorizeListing($request, $listing);
        $validated = $request->validate(['status' => ['required', 'in:draft,pending,unavailable']]);
        $listing->update(['status' => $validated['status']]);

        return new ListingResource($listing->load(['category', 'shop', 'images']));
    }

    public function destroyListing(Request $request, Listing $listing)
    {
        $this->authorizeListing($request, $listing);

        DB::transaction(function () use ($listing) {
            foreach ($listing->images as $image) {
                if (! Storage::disk('public')->delete($image->path)) {
                    abort(500, 'Impossible de supprimer un fichier image de l’annonce.');
                }
            }
            $listing->delete();
        });

        return response()->json(['message' => 'Annonce supprimée.']);
    }

    private function validatedListing(Request $request, bool $sometimes = false): array
    {
        $required = $sometimes ? ['sometimes', 'required'] : ['required'];

        return $request->validate([
            'category_id' => [...$required, 'integer', 'exists:categories,id,is_active,1'],
            'title' => [...$required, 'string', 'max:180'],
            'description' => [...$required, 'string', 'min:20', 'max:10000'],
            'price' => [...$required, 'numeric', 'min:0', 'max:9999999999.99'],
            'brand' => ['sometimes', 'nullable', 'string', 'max:100'],
            'reference' => ['sometimes', 'nullable', 'string', 'max:100'],
            'compatibility' => ['sometimes', 'nullable', 'string', 'max:255'],
            'condition' => [...$required, 'in:new,used,refurbished'],
            'quantity' => ['sometimes', 'integer', 'min:1', 'max:100000'],
            'city' => [...$required, 'string', 'max:100'],
            'images' => ['sometimes', 'array', 'max:6'],
            'images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);
    }

    private function storeImages(Request $request, Listing $listing): void
    {
        foreach ((array) $request->file('images', []) as $file) {
            $path = $file->store('listings/'.$listing->id, 'public');
            if (! $path) {
                abort(500, 'Impossible d’enregistrer une image de l’annonce.');
            }
            $listing->images()->create(['path' => $path]);
        }
    }

    private function authorizeListing(Request $request, Listing $listing): void
    {
        abort_unless($listing->seller_shop_id === $request->user()->shop?->id, 404);
    }

    public function contacts(Request $request)
    {
        $shopId = $request->user()->shop()->value('id');
        abort_unless($shopId, 403);
        $contacts = ListingContact::query()
            ->whereHas('listing', fn ($query) => $query->where('seller_shop_id', $shopId))
            ->with('listing:id,title,slug')
            ->latest()
            ->paginate(30);

        return response()->json(['data' => $contacts]);
    }

    public function updateContactStatus(Request $request, ListingContact $contact)
    {
        $shopId = $request->user()->shop()->value('id');
        abort_unless($shopId && $contact->listing()->where('seller_shop_id', $shopId)->exists(), 404);
        $validated = $request->validate(['status' => ['required', 'in:new,read,closed']]);
        $contact->update($validated);

        return response()->json(['data' => $contact->fresh()]);
    }
}
