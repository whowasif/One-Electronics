<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use App\Models\ApiToken;
use App\Models\User;

class VerifyApiToken
{
    public function handle(Request $request, Closure $next)
    {
        $auth = $request->header('Authorization');
        $token = null;
        if ($auth && str_starts_with($auth, 'Bearer ')) {
            $token = substr($auth, 7);
        }
        if (!$token) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }
        $record = ApiToken::where('token', $token)->first();
        if (!$record) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }
        $user = User::find($record->user_id);
        if (!$user) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }
        // Make $request->user() return this user
        $request->setUserResolver(function () use ($user) {
            return $user;
        });
        return $next($request);
    }
}
