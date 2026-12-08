<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\ListingResource;
use App\Models\Category;
use App\Models\Listing;
use App\Models\ListingReport;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    public function dashboard()
    {
        return response()->json([
            'data' => [
                'users' => User::count(),
                'suspended_users' => User::where('status', 'suspended')->count(),
                'listings' => Listing::count(),
                'pending_listings' => Listing::where('status', 'pending')->count(),
                'active_listings' => Listing::where('status', 'active')->count(),
                'pending_reports' => ListingReport::where('status', 'pending')->count(),
                'categories' => Category::count(),
            ],
        ]);
    }

    public function users(Request $request)
    {
        $validated = $request->validate([
            'q' => ['sometimes', 'string', 'max:120'],
            'role' => ['sometimes', 'in:buyer,seller,admin'],
            'status' => ['sometimes', 'in:active,pending,suspended'],
        ]);

        $query = User::query()->with('shop')->latest();
        if (! empty($validated['q'])) {
            $term = '%'.addcslashes($validated['q'], '%_\\').'%';
            $query->where(fn ($users) => $users->where('name', 'like', $term)->orWhere('email', 'like', $term));
        }
        foreach (['role', 'status'] as $filter) {
            if (isset($validated[$filter])) {
                $query->where($filter, $validated[$filter]);
            }
        }

        return response()->json(['data' => $query->paginate(30)]);
    }

    public function updateUserStatus(Request $request, User $user)
    {
        abort_if($request->user()->is($user), 422, 'Un administrateur ne peut pas suspendre son propre compte.');
        $validated = $request->validate(['status' => ['required', 'in:active,suspended']]);

        $user->update($validated);
        if ($user->shop) {
            $user->shop->update(['status' => $validated['status'] === 'active' ? 'active' : 'suspended']);
            if ($validated['status'] === 'suspended') {
                $user->shop->listings()->where('status', 'active')->update(['status' => 'suspended']);
            }
        }

        return response()->json(['data' => $user->fresh()->load('shop')]);
    }

    public function listings(Request $request)
    {
        $validated = $request->validate(['status' => ['sometimes', 'in:draft,pending,active,unavailable,rejected,suspended']]);
        $query = Listing::query()->with(['category', 'shop', 'images'])->latest();
        if (isset($validated['status'])) {
            $query->where('status', $validated['status']);
        }

        return ListingResource::collection($query->paginate(30));
    }

    public function moderateListing(Request $request, Listing $listing)
    {
        $validated = $request->validate([
            'status' => ['required', 'in:active,rejected,suspended'],
            'note' => ['required_if:status,rejected,suspended', 'nullable', 'string', 'max:2000'],
        ]);

        $listing->update([
            'status' => $validated['status'],
            'moderated_by' => $request->user()->id,
            'moderated_at' => now(),
            'moderation_note' => $validated['note'] ?? null,
        ]);

        return new ListingResource($listing->load(['category', 'shop', 'images']));
    }

    public function categories()
    {
        return response()->json(['data' => Category::query()->with('parent')->orderBy('sort_order')->orderBy('name')->paginate(50)]);
    }

    public function reports(Request $request)
    {
        $validated = $request->validate(['status' => ['sometimes', 'in:pending,reviewed,dismissed,actioned']]);
        $query = ListingReport::query()->with([
            'listing:id,title,slug,seller_shop_id',
            'reporter:id,name,email',
        ])->latest();
        if (isset($validated['status'])) {
            $query->where('status', $validated['status']);
        }

        return response()->json(['data' => $query->paginate(30)]);
    }

    public function updateReportStatus(Request $request, ListingReport $report)
    {
        $validated = $request->validate(['status' => ['required', 'in:reviewed,dismissed,actioned']]);
        $report->update([
            'status' => $validated['status'],
            'reviewed_by' => $request->user()->id,
            'reviewed_at' => now(),
        ]);

        return response()->json(['data' => $report->fresh()]);
    }

    public function storeCategory(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'parent_id' => ['nullable', 'integer', 'exists:categories,id'],
            'is_active' => ['sometimes', 'boolean'],
            'sort_order' => ['sometimes', 'integer', 'min:0', 'max:65535'],
        ]);
        $validated['slug'] = Str::slug($validated['name']);
        $validated['slug'] .= '-'.Str::lower(Str::random(5));

        return response()->json(['data' => Category::create($validated)], 201);
    }

    public function updateCategory(Request $request, Category $category)
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:120'],
            'parent_id' => ['sometimes', 'nullable', 'integer', Rule::exists('categories', 'id')->whereNot('id', $category->id)],
            'is_active' => ['sometimes', 'boolean'],
            'sort_order' => ['sometimes', 'integer', 'min:0', 'max:65535'],
        ]);
        if (isset($validated['name']) && $validated['name'] !== $category->name) {
            $validated['slug'] = Str::slug($validated['name']).'-'.Str::lower(Str::random(5));
        }
        $category->update($validated);

        return response()->json(['data' => $category->fresh()]);
    }

    public function destroyCategory(Category $category)
    {
        abort_if($category->listings()->exists() || $category->children()->exists(), 422, 'Cette catégorie contient des annonces ou sous-catégories.');
        $category->delete();

        return response()->json(['message' => 'Catégorie supprimée.']);
    }
}
