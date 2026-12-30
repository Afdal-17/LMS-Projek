<?php

use App\Http\Middleware\EnforceDataScope;
use App\Http\Middleware\EnsurePermission;
use App\Http\Middleware\SetLocale;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Http\Exceptions\ThrottleRequestsException;
use Illuminate\Http\Request;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // API memakai autentikasi berbasis sesi/cookie sesuai spesifikasi,
        // sehingga middleware sesi + CSRF perlu ditambahkan ke grup api.
        $middleware->api(prepend: [
            EncryptCookies::class,
            AddQueuedCookiesToResponse::class,
            StartSession::class,
            ValidateCsrfToken::class,
            SetLocale::class,
        ]);

        $middleware->validateCsrfTokens(except: [
            'api/v1/hris/webhook',
        ]);

        $middleware->alias([
            'scope' => EnforceDataScope::class,
            'permission' => EnsurePermission::class,
            'locale' => SetLocale::class,
        ]);

        // Request API yang tidak terautentikasi tidak boleh diarahkan ke
        // route login (route tersebut tidak ada); null agar dirender sebagai
        // envelope JSON 401 sesuai spesifikasi API.
        $middleware->redirectGuestsTo(function (Request $request): ?string {
            return $request->is('api/*') ? null : '/';
        });
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        // Envelope error sesuai api-specification-conventions:
        // { "error": { "code": "...", "message": "...", "details": {} } }
        $exceptions->render(function (Throwable $e, Request $request) {
            if (! $request->is('api/*') && ! $request->expectsJson()) {
                return null;
            }

            [$status, $code, $message, $details] = match (true) {
                $e instanceof ValidationException => [422, 'VALIDATION_ERROR', __('api.validation_error'), $e->errors()],
                $e instanceof AuthenticationException => [401, 'UNAUTHENTICATED', __('api.unauthenticated'), null],
                $e instanceof AuthorizationException,
                $e instanceof AccessDeniedHttpException => [403, 'FORBIDDEN', $e->getMessage() ?: __('api.forbidden'), null],
                $e instanceof ModelNotFoundException,
                $e instanceof NotFoundHttpException => [404, 'NOT_FOUND', __('api.not_found'), null],
                $e instanceof ThrottleRequestsException => [429, 'RATE_LIMITED', __('api.rate_limited'), null],
                $e instanceof HttpExceptionInterface => [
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
