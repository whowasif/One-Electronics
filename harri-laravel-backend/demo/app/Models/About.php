<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class About extends Model
{
    use HasFactory;
    protected $table = 'about';
    public $timestamps = false; // table only has updated_at managed manually
    protected $fillable = [
        'heading','section1','section2','section3','section4','section5',
        'image1_url','image2_url','image3_url','image4_url'
    ];
}
