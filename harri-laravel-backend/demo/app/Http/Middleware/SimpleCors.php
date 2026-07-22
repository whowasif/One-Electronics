<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SimpleCors
{
    public function handle(Request $request, Closure $next): Response
    {
        $origin = $request->headers->get('Origin') ?: '';

        $allowedOrigins = array_values(array_filter([
            // Env-configured origins
            env('FRONTEND_URL'),
            env('ADMIN_PANEL_URL'),

            // Production domains
            'https://oneelectronics.com.bd',
            'https://www.oneelectronics.com.bd',
            'https://admin.oneelectronics.com.bd',

            // Dev origins
            'http://127.0.0.1:3000',
            'http://127.0.0.1:3001',
            'http://127.0.0.1:3002',
            'http://127.0.0.1:3005',
            'http://localhost:3000',
            'http://localhost:3001',
            'http://localhost:3002',
            'http://localhost:3005',
        ], fn ($value) => is_string($value) && trim($value) !== ''));

        $allowOriginHeader = in_array($origin, $allowedOrigins, true)
            ? $origin
            : ($allowedOrigins[0] ?? 'https://oneelectronics.com.bd');

        if ($request->getMethod() === 'OPTIONS') {
            return response('', 204)
                ->header('Access-Control-Allow-Origin', $allowOriginHeader)
                ->header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
                ->header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept')
                ->header('Access-Control-Expose-Headers', '')
                ->header('Access-Control-Max-Age', '600')
                ->header('Access-Control-Allow-Credentials', 'true')
                ->header('Vary', 'Origin');
        }

        $response = $next($request);
        $response->headers->set('Access-Control-Allow-Origin', $allowOriginHeader);
        $response->headers->set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
        $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept');
        $response->headers->set('Access-Control-Allow-Credentials', 'true');
        $response->headers->set('Vary', 'Origin');

        return $response;
    }
}
