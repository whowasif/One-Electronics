<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DealerApplication extends Model
{
    use HasFactory;

    protected $table = 'dealer_applications';

    protected $fillable = [
        'full_name',
        'company_name',
        'email',
        'phone',
        'business_location',
        'years_in_business',
        'product_interest',
        'message_notes',
    ];
}
