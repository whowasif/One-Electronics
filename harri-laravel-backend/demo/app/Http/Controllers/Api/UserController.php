<?php

namespace App\Http\Controllers\Api;

use Illuminate\Routing\Controller as BaseController;
use App\Models\User;

class UserController extends BaseController
{
    public function index()
    {
        return response()->json(User::query()->orderByDesc('id')->get());
    }
}
