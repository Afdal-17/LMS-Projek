<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Symfony\Component\HttpFoundation\Response;

/**
 * Resolusi bahasa aktif (FR-AUTH-007, NFR-004):
 * Accept-Language header > users.preferred_language > default sistem (id).
 */
class SetLocale
{
    private const SUPPORTED = ['id', 'en'];

    public function handle(Request $request, Closure $next): Response
    {
        $locale = $this->fromHeader($request->header('Accept-Language'));

        if (! $locale && $request->user()) {
            $locale = $request->user()->preferred_language;
        }

        $locale = in_array($locale, self::SUPPORTED, true) ? $locale : config('app.locale', 'id');

        App::setLocale($locale);
        $request->attributes->set('locale', $locale);

        $response = $next($request);
        $response->headers->set('Content-Language', $locale);

        return $response;
    }

    private function fromHeader(?string $header): ?string
    {
        if (! $header) {
            return null;
        }

        // Contoh: "en-US,en;q=0.9,id;q=0.8"
        foreach (explode(',', $header) as $part) {
            $tag = strtolower(trim(explode(';', $part)[0]));
            if ($tag === '') {
                continue;
            }

            $primary = explode('-', $tag)[0];
            if (in_array($primary, self::SUPPORTED, true)) {
                return $primary;
            }
        }

        return null;
    }
}
