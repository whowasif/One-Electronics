<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    protected $table = 'products';

    protected $fillable = [
        'name', 'description', 'category_id', 'price', 'brand', 'product_type', 'model', 'stock',
        'image_url', 'image_public_id',
        'video_url', 'video_public_id',
        'specs', 'wattage', 'battery_capacity', 'switch_type', 'socket_type', 'features', 'coupon_id',
        'is_top_rated', 'is_best_selling', 'is_latest_product', 'is_featured'
    ];

    protected $casts = [
        'specs' => 'array',
        'features' => 'array',
        'price' => 'decimal:2',
        'is_featured' => 'boolean',
        'is_top_rated' => 'boolean',
        'is_best_selling' => 'boolean',
        'is_latest_product' => 'boolean',
        'image_url' => 'array',
    ];
}
