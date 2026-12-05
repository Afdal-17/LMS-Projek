<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsurePermission
{
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        $user = Auth::user();

        if (! $user) {
            abort(401, __('api.unauthenticated'));
        }

        $allowed = $user->roles()
            ->whereHas('permissions', fn ($q) => $q->where('code', $permission))
            ->exists();

        if (! $allowed) {
            abort(403, __('api.forbidden')." [{$permission}]");
        }

        return $next($request);
    }
}
