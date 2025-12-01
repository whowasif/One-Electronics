<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Media extends Model
{
    use HasFactory;
    
    protected $table = 'media';
    
    public $timestamps = false;
    
    protected $fillable = [
        'media_type',
        'date',
        'title',
        'short_details',
        'full_news',
        'featured',
        'image',
        'image_public_id',
    ];
    
    protected $casts = [
        'date' => 'date',
        'featured' => 'boolean',
    ];
}
