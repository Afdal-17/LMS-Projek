<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // API memakai autentikasi berbasis sesi/cookie sesuai spesifikasi,
        // sehingga middleware sesi perlu ditambahkan ke grup api.
        $middleware->api(prepend: [
            \Illuminate\Cookie\Middleware\EncryptCookies::class,
            \Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse::class,
            \Illuminate\Session\Middleware\StartSession::class,
            \App\Http\Middleware\SetLocale::class,
        ]);

        $middleware->alias([
            'scope' => \App\Http\Middleware\EnforceDataScope::class,
            'permission' => \App\Http\Middleware\EnsurePermission::class,
            'locale' => \App\Http\Middleware\SetLocale::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        // Envelope error sesuai api-specification-conventions:
        // { "error": { "code": "...", "message": "...", "details": {} } }
        $exceptions->render(function (\Throwable $e, Request $request) {
            if (! $request->is('api/*') && ! $request->expectsJson()) {
                return null;
            }

            [$status, $code, $message, $details] = match (true) {
                $e instanceof \Illuminate\Validation\ValidationException
                    => [422, 'VALIDATION_ERROR', __('api.validation_error'), $e->errors()],
                $e instanceof \Illuminate\Auth\AuthenticationException
                    => [401, 'UNAUTHENTICATED', __('api.unauthenticated'), null],
                $e instanceof \Illuminate\Auth\Access\AuthorizationException,
                $e instanceof \Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException
                    => [403, 'FORBIDDEN', $e->getMessage() ?: __('api.forbidden'), null],
                $e instanceof \Illuminate\Database\Eloquent\ModelNotFoundException,
                $e instanceof \Symfony\Component\HttpKernel\Exception\NotFoundHttpException
                    => [404, 'NOT_FOUND', __('api.not_found'), null],
                $e instanceof \Illuminate\Http\Exceptions\ThrottleRequestsException
                    => [429, 'RATE_LIMITED', __('api.rate_limited'), null],
                $e instanceof \Symfony\Component\HttpKernel\Exception\HttpExceptionInterface
                    => [
                        $e->getStatusCode(),
                        match ($e->getStatusCode()) {
                            401 => 'UNAUTHENTICATED',
                            403 => 'FORBIDDEN',
                            404 => 'NOT_FOUND',
                            405 => 'METHOD_NOT_ALLOWED',
                            409 => 'CONFLICT',
                            422 => 'VALIDATION_ERROR',
                            429 => 'RATE_LIMITED',
                            default => $e->getStatusCode() >= 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR',
                        },
                        $e->getMessage() ?: __('api.server_error'),
                        null,
                    ],
                default => [
                    500,
                    'INTERNAL_ERROR',
                    config('app.debug') ? $e->getMessage() : __('api.server_error'),
                    null,
                ],
            };

            return response()->json([
                'error' => [
                    'code' => $code,
                    'message' => $message,
                    'details' => $details ?? (object) [],
                ],
            ], $status);
        });
    })->create();
