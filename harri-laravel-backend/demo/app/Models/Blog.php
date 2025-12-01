<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Blog extends Model
{
    use HasFactory;
    
    protected $table = 'blog';
    
    public $timestamps = false;
    
    protected $fillable = [
        'blog_type',
        'date',
        'duration',
        'picture', 'picture_public_id',
        'title',
        'full_blog',
        'short_details',
        'featured',
    ];
    
    protected $casts = [
        'date' => 'date',
        'featured' => 'boolean',
    ];
}
