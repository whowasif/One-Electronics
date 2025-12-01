<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Message extends Model
{
    // Actual migration creates 'messages' table
    protected $table = 'messages';

    protected $fillable = [
        'name',
        'email',
        'subject',
        'message',
        'status',
    ];

    // Enable timestamps since table has created_at and updated_at
    public $timestamps = true;
}
