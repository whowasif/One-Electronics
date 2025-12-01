<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Portfolio extends Model
{
    // Correct table name
    protected $table = 'portfolio';

    // Allow mass assignment for all editable columns
    protected $fillable = [
        'title',
        'section1',
        'section2',
        'section3',
        'section4',
        'section5',
        'image1_url',
        'image2_url',
        'image3_url',
        'image4_url',
        'published_at'
    ];

    public $timestamps = true;
}
