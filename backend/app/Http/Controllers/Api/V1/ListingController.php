<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\ListingResource;
use App\Models\Listing;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

class ListingController extends Controller
{
    public function index(Request $request)
    {
        $validated = $request->validate([
            'q' => ['sometimes', 'string', 'max:120'],
            'category' => ['sometimes', 'string', 'max:120'],
            'brand' => ['sometimes', 'string', 'max:100'],
            'city' => ['sometimes', 'string', 'max:100'],
            'condition' => ['sometimes', 'in:new,used,refurbished'],
            'min_price' => ['sometimes', 'numeric', 'min:0'],
            'max_price' => ['sometimes', 'numeric', 'min:0'],
            'sort' => ['sometimes', 'in:latest,price_asc,price_desc'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:48'],
        ]);

        $query = Listing::query()
            ->where('status', 'active')
            ->whereHas('shop', fn (Builder $shop) => $shop->where('status', 'active')
                ->whereHas('user', fn (Builder $user) => $user->where('status', 'active')))
            ->whereHas('category', fn (Builder $category) => $category->where('is_active', true))
            ->with(['category', 'shop', 'images']);

        if (! empty($validated['q'])) {
            $term = '%'.addcslashes($validated['q'], '%_\\').'%';
            $query->where(function (Builder $search) use ($term) {
                $search->where('title', 'like', $term)
                    ->orWhere('description', 'like', $term)
                    ->orWhere('brand', 'like', $term)
                    ->orWhere('reference', 'like', $term)
                    ->orWhere('compatibility', 'like', $term);
            });
        }

        if (isset($validated['category']) && $validated['category'] !== '') {
            if (ctype_digit($validated['category'])) {
                $query->where('category_id', (int) $validated['category']);
            } else {
                $query->whereHas('category', fn (Builder $category) => $category
                    ->where('name', $validated['category'])
                    ->orWhere('slug', $validated['category']));
            }
        }

        foreach (['brand' => 'brand', 'city' => 'city', 'condition' => 'condition'] as $filter => $column) {
            if (isset($validated[$filter]) && $validated[$filter] !== '') {
                $query->where($column, $validated[$filter]);
            }
        }

        if (isset($validated['min_price'])) {
            $query->where('price', '>=', $validated['min_price']);
        }

        if (isset($validated['max_price'])) {
            $query->where('price', '<=', $validated['max_price']);
        }

        match ($validated['sort'] ?? 'latest') {
            'price_asc' => $query->orderBy('price')->orderByDesc('id'),
            'price_desc' => $query->orderByDesc('price')->orderByDesc('id'),
            default => $query->latest(),
        };

        return ListingResource::collection($query->paginate($validated['per_page'] ?? 12));
    }

    public function filters()
    {
        $listings = Listing::query()
            ->where('status', 'active')
            ->whereHas('shop', fn (Builder $shop) => $shop->where('status', 'active')
                ->whereHas('user', fn (Builder $user) => $user->where('status', 'active')));

        return response()->json([
            'data' => [
                'brands' => (clone $listings)->whereNotNull('brand')->where('brand', '<>', '')
                    ->distinct()->orderBy('brand')->pluck('brand'),
                'cities' => (clone $listings)->whereNotNull('city')
                    ->distinct()->orderBy('city')->pluck('city'),
            ],
        ]);
    }

    public function show(Listing $listing): ListingResource
    {
        abort_unless(
            $listing->status === 'active'
            && $listing->shop->status === 'active'
            && $listing->shop->user->status === 'active'
            && $listing->category->is_active,
            404
        );

        return new ListingResource($listing->load(['category', 'shop', 'images']));
    }
}
