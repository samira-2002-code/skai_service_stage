<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Listing extends Model
{
    protected $fillable = [
        'seller_shop_id', 'category_id', 'title', 'slug', 'description', 'price',
        'brand', 'reference', 'compatibility', 'condition', 'quantity', 'city', 'status',
        'moderated_by', 'moderated_at', 'moderation_note',
    ];

    protected function casts(): array
    {
        return ['price' => 'decimal:2'];
    }

    public function shop(): BelongsTo
    {
        return $this->belongsTo(SellerShop::class, 'seller_shop_id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ListingImage::class)->orderBy('sort_order');
    }

    public function favorites(): HasMany
    {
        return $this->hasMany(Favorite::class);
    }

    public function contacts(): HasMany
    {
        return $this->hasMany(ListingContact::class);
    }

    public function reports(): HasMany
    {
        return $this->hasMany(ListingReport::class);
    }
}
