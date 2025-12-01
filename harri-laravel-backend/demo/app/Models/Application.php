<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Application extends Model
{
    protected $table = 'application';

    protected $fillable = [
        'name',
        'email',
        'phone',
        'cv',
        'application_post_id',
        'position',
    ];

    public $timestamps = false;
}
