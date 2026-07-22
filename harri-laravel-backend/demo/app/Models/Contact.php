<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Contact extends Model
{
    use HasFactory;
    protected $table = 'contacts';
    protected $fillable = [
        'head_quarter',
        'factory',
        'emails',
        'phones',
        'business_hours',
        'address_coordinate',
        'insta',
        'fb',
        'youtube',
        'linkedin',
        'whatsapp',
    ];

    public $timestamps = false;
}
