<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ApplicationPost extends Model
{
    protected $table = 'application_post';

    protected $fillable = [
        'position',
        'title',
        'short_details',
        'location',
        'job_type',
    ];

    public $timestamps = false;
}
