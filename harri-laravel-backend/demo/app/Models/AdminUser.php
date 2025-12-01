<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Hash;

class AdminUser extends Model
{
    use HasFactory;

    protected $table = 'admin_user';

    public $timestamps = false; // table uses created_at custom format only

    protected $fillable = [
        'username',
        'email',
        'password_hash',
        'full_name',
        'phone',
        'profile_pic',
        'role',
        'is_active',
        'last_login',
        'created_at'
    ];

    // Ensure password is always hashed when set via create/update if not already hashed
    public function setPasswordHashAttribute($value)
    {
        // If existing value already looks like bcrypt (starts with $2y$) keep it
        if (is_string($value) && str_starts_with($value, '$2y$')) {
            $this->attributes['password_hash'] = $value;
        } else {
            $this->attributes['password_hash'] = Hash::make($value);
        }
    }
}
