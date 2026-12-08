<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\ListingResource;
use App\Models\SellerShop;

class PublicShopController extends Controller
{
    public function show(SellerShop $shop)
    {
        abort_unless($shop->status === 'active' && $shop->user->status === 'active', 404);

        $listings = $shop->listings()
            ->where('status', 'active')
            ->with(['category', 'shop', 'images'])
            ->latest()
            ->paginate(12);

        return response()->json([
            'data' => [
                'shop' => $shop->only(['name', 'slug', 'description', 'city']),
                'listings' => ListingResource::collection($listings)->response()->getData(true),
            ],
        ]);
    }
}
