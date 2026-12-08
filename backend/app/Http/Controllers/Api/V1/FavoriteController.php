<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\ListingResource;
use App\Models\Favorite;
use App\Models\Listing;
use Illuminate\Http\Request;

class FavoriteController extends Controller
{
    public function index(Request $request)
    {
        $userId = $request->user()->id;
        $listings = Listing::query()
            ->whereHas('favorites', fn ($query) => $query->where('user_id', $userId))
            ->where('status', 'active')
            ->with(['category', 'shop', 'images'])
            ->orderByDesc(
                Favorite::query()
                    ->select('created_at')
                    ->whereColumn('favorites.listing_id', 'listings.id')
                    ->where('user_id', $userId)
                    ->limit(1)
            )
            ->paginate(24);

        return ListingResource::collection($listings);
    }

    public function store(Request $request, Listing $listing)
    {
        abort_unless(
            $listing->status === 'active'
            && $listing->shop->status === 'active'
            && $listing->shop->user->status === 'active',
            404
        );

        Favorite::firstOrCreate([
            'user_id' => $request->user()->id,
            'listing_id' => $listing->id,
        ]);

        return response()->json(['message' => 'Annonce ajoutée aux favoris.'], 201);
    }

    public function destroy(Request $request, Listing $listing)
    {
        Favorite::query()
            ->where('user_id', $request->user()->id)
            ->where('listing_id', $listing->id)
            ->delete();

        return response()->json(['message' => 'Annonce retirée des favoris.']);
    }
}
