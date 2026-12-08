<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Listing;
use Illuminate\Http\Request;

class ListingReportController extends Controller
{
    public function store(Request $request, Listing $listing)
    {
        abort_if($listing->shop->user_id === $request->user()->id, 403);
        abort_unless($listing->status === 'active', 404);

        $validated = $request->validate([
            'reason' => ['required', 'string', 'max:100'],
            'details' => ['nullable', 'string', 'max:2000'],
        ]);

        $listing->reports()->create([
            'reporter_id' => $request->user()->id,
            ...$validated,
        ]);

        return response()->json(['message' => 'Le signalement a été transmis à l’équipe de modération.'], 201);
    }
}
