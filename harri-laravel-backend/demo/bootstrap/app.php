<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use App\Http\Middleware\SimpleCors;
use App\Http\Middleware\VerifyApiToken;
use App\Http\Middleware\VerifyAdminToken;
use App\Http\Middleware\ForceJsonResponse;
use App\Http\Middleware\EnsureSuperAdmin;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Removed Sanctum stateful middleware from API group to avoid 419 CSRF/page expired
        // errors on stateless JSON requests (frontend uses bearer tokens, not cookies).
        $middleware->api(prepend: [
            // \Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful::class,
            ForceJsonResponse::class,
        ]);

        $middleware->alias([
            'verified' => \App\Http\Middleware\EnsureEmailIsVerified::class,
            'api.token' => VerifyApiToken::class,
            'admin.jwt' => VerifyAdminToken::class,
            'admin.super' => EnsureSuperAdmin::class,
        ]);

        $middleware->append(SimpleCors::class);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
