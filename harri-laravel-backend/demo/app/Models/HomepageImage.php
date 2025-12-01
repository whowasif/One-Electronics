<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HomepageImage extends Model
{
    use HasFactory;
    protected $table = 'homepage_images';
    protected $fillable = [
        'image_url','alt_text','title','subtitle','button_text','button_link','display_order','visible'
    ];
}
