<?php

namespace App\Http\Middleware;

use App\Models\AdminUser;
use Closure;
use Illuminate\Http\Request;

class VerifyAdminToken
{
    public function handle(Request $request, Closure $next)
    {
        $auth = $request->header('Authorization');
        if (!$auth || !str_starts_with($auth, 'Bearer ')) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }
        $token = substr($auth, 7);
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }
        [$headerB64, $bodyB64, $sigB64] = $parts;
        $secret = config('app.key', 'base64:admin_dev_secret');
        $expected = base64_encode(hash_hmac('sha256', $headerB64 . '.' . $bodyB64, $secret, true));
        if (!hash_equals($expected, $sigB64)) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }
        $payloadJson = base64_decode($bodyB64, true);
        if (!$payloadJson) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }
        $payload = json_decode($payloadJson, true);
        if (!is_array($payload) || !isset($payload['id'])) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }
        $admin = AdminUser::find($payload['id']);
        if (!$admin) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }
        // Attach admin to request resolver
        $request->setUserResolver(function () use ($admin) {
            return $admin;
        });
        return $next($request);
    }
}
