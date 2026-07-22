<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class EnsureSuperAdmin
{
    public function handle(Request $request, Closure $next)
    {
        $admin = $request->user();
        if (!$admin || ($admin->role ?? null) !== 'superadmin') {
            return response()->json(['message' => 'Forbidden'], 403);
        }
        return $next($request);
    }
}
