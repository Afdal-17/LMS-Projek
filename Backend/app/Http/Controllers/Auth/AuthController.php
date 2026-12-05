<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\AuditLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $key = 'login:' . $request->ip();
        if (RateLimiter::tooManyAttempts($key, 5)) {
            $seconds = RateLimiter::availableIn($key);
            throw ValidationException::withMessages([
                'email' => "Terlalu banyak percobaan login. Coba lagi dalam {$seconds} detik.",
            ]);
        }

        if (! Auth::attempt($request->only('email', 'password'), $request->boolean('remember'))) {
            RateLimiter::hit($key, 300);

            AuditLog::create([
                'actor_user_id' => null,
                'event_category' => 'auth',
                'action' => 'login_failed',
                'entity_type' => 'user',
                'entity_id' => null,
                'new_values' => ['email' => $request->email],
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]);

            throw ValidationException::withMessages([
                'email' => 'Email atau password salah.',
            ]);
        }

        RateLimiter::clear($key);

        $user = Auth::user();

        // Reject akun nonaktif (FR-AUTH-008)
        if (! $user->is_active) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            AuditLog::create([
                'actor_user_id' => $user->id,
                'event_category' => 'auth',
                'action' => 'login_rejected_inactive',
                'entity_type' => 'user',
                'entity_id' => $user->id,
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]);

            throw ValidationException::withMessages([
                'email' => 'Akun Anda tidak aktif. Hubungi admin.',
            ]);
        }

        AuditLog::create([
            'actor_user_id' => $user->id,
            'event_category' => 'auth',
            'action' => 'login_success',
            'entity_type' => 'user',
            'entity_id' => $user->id,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        $request->session()->regenerate();

        return response()->json([
            'data' => [
                'user' => $user->load('roles', 'employee.department', 'employee.position'),
                'token' => $request->session()->token(),
            ],
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }

    public function logout(Request $request)
    {
        $user = Auth::user();

        AuditLog::create([
            'actor_user_id' => $user?->id,
            'event_category' => 'auth',
            'action' => 'logout',
            'entity_type' => 'user',
            'entity_id' => $user?->id,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json([
            'data' => null,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }

    public function me(Request $request)
    {
        $user = Auth::user()->load([
            'roles',
            'employee.department',
            'employee.position',
            'employee.subordinates',
            'employee.managedBy',
        ]);

        $scopes = $user->roles->map(function ($role) {
            $pivot = $role->pivot;
            return [
                'role_code' => $role->code,
                'role_name' => $role->name,
                'scope_type' => $pivot->scope_type,
                'scope_department_id' => $pivot->scope_department_id,
            ];
        });

        return response()->json([
            'data' => [
                'user' => $user,
                'scopes' => $scopes,
            ],
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }
}
