<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Coupon extends Model
{
    use HasFactory;

    // Existing MySQL table name is singular: coupon
    protected $table = 'coupon';

    // Legacy table has no created_at / updated_at columns
    public $timestamps = false;

    // Columns present in the screenshot / legacy schema
    protected $fillable = [
        'coupon_name', 'coupon_type', 'amount', 'expire_date', 'coupon_code', 'terms', 'active', 'minimum_amount'
    ];

    protected $casts = [
        'expire_date' => 'date',
        'active' => 'boolean',
        'amount' => 'decimal:2',
        'minimum_amount' => 'decimal:2'
    ];
}
