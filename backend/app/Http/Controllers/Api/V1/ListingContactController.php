<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Listing;
use Illuminate\Http\Request;

class ListingContactController extends Controller
{
    public function store(Request $request, Listing $listing)
    {
        abort_if($request->user() && $request->user()->status !== 'active', 403, 'Ce compte est suspendu.');
        abort_unless(
            $listing->status === 'active'
            && $listing->shop->status === 'active'
            && $listing->shop->user->status === 'active',
            404
        );

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['required', 'string', 'max:24', 'regex:/^(?:\+212|0)[5-7]\d{8}$/'],
            'message' => ['required', 'string', 'min:10', 'max:3000'],
        ]);

        $listing->contacts()->create([
            'sender_id' => $request->user()?->id,
            'sender_name' => $validated['name'],
            'sender_email' => $validated['email'],
            'sender_phone' => $validated['phone'],
            'message' => $validated['message'],
        ]);

        return response()->json(['message' => 'Votre demande a été envoyée au vendeur.'], 201);
    }
}
