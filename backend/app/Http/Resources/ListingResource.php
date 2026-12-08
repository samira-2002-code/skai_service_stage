<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ListingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'description' => $this->description,
            'price' => $this->price,
            'brand' => $this->brand,
            'reference' => $this->reference,
            'compatibility' => $this->compatibility,
            'condition' => $this->condition,
            'quantity' => $this->quantity,
            'city' => $this->city,
            'status' => $this->status,
            'moderation_note' => $this->moderation_note,
            'category' => $this->whenLoaded('category', fn () => [
                'id' => $this->category->id,
                'name' => $this->category->name,
                'slug' => $this->category->slug,
            ]),
            'shop' => $this->whenLoaded('shop', fn () => [
                'id' => $this->shop->id,
                'name' => $this->shop->name,
                'slug' => $this->shop->slug,
                'city' => $this->shop->city,
            ]),
            'images' => $this->whenLoaded('images', fn () => $this->images->map(
                fn ($image) => ['id' => $image->id, 'url' => asset('storage/'.$image->path)]
            )->values()),
            'created_at' => $this->created_at,
        ];
    }
}
