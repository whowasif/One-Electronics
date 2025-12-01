<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BusinessInquiry extends Model
{
    use HasFactory;

    protected $table = 'business_inquiries';

    protected $fillable = [
        'full_name',
        'organization',
        'email',
        'phone',
        'project_type',
        'budget_range',
        'timeline',
        'message_project_detail',
    ];
}
