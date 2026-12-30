<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $key = 'login:'.$request->ip();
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

    /**
     * POST /api/v1/auth/forgot-password — minta token reset password (FR-AUTH-003).
     */
    public function forgotPassword(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
        ]);

        $key = 'forgot-password:'.$request->ip();
        if (RateLimiter::tooManyAttempts($key, 5)) {
            $seconds = RateLimiter::availableIn($key);
            throw ValidationException::withMessages([
                'email' => "Terlalu banyak permintaan reset password. Coba lagi dalam {$seconds} detik.",
            ]);
        }
        RateLimiter::hit($key, 300);

        $user = User::where('email', $validated['email'])->where('is_active', true)->first();

        if ($user) {
            $plainToken = Str::random(64);

            DB::table('password_reset_tokens')->updateOrInsert(
                ['email' => $user->email],
                [
                    'token' => Hash::make($plainToken),
                    'created_at' => now(),
                ]
            );

            AuditLog::create([
                'actor_user_id' => $user->id,
                'event_category' => 'auth',
                'action' => 'password_reset_requested',
                'entity_type' => 'user',
                'entity_id' => $user->id,
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]);

            try {
                Mail::raw(
                    "Gunakan token berikut untuk mereset password akun Corporate LMS Anda (berlaku 60 menit):\n\n{$plainToken}",
                    function ($message) use ($user) {
                        $message->to($user->email)->subject('Reset Password - Corporate LMS');
                    }
                );
            } catch (\Throwable $e) {
                Log::warning('Failed to send password reset email', [
                    'email' => $user->email,
                    'error' => $e->getMessage(),
                ]);
            }
        }

        return response()->json([
            'data' => [
                'message' => 'Jika email terdaftar dan aktif, instruksi reset password telah dikirim.',
            ],
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }

    /**
     * POST /api/v1/auth/reset-password — terapkan password baru dengan token (FR-AUTH-003).
     */
    public function resetPassword(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'token' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $record = DB::table('password_reset_tokens')
            ->where('email', $validated['email'])
            ->first();

        if (! $record || ! Hash::check($validated['token'], $record->token)) {
            throw ValidationException::withMessages([
                'token' => 'Token reset password tidak valid.',
            ]);
        }

        if ($record->created_at && now()->subMinutes(60)->isAfter($record->created_at)) {
            DB::table('password_reset_tokens')->where('email', $validated['email'])->delete();
            throw ValidationException::withMessages([
                'token' => 'Token reset password sudah kedaluwarsa.',
            ]);
        }

        $user = User::where('email', $validated['email'])->where('is_active', true)->first();
        if (! $user) {
            throw ValidationException::withMessages([
                'email' => 'Akun tidak ditemukan atau tidak aktif.',
            ]);
        }

        $user->update([
            'password_hash' => Hash::make($validated['password']),
        ]);

        DB::table('password_reset_tokens')->where('email', $validated['email'])->delete();

        AuditLog::create([
            'actor_user_id' => $user->id,
            'event_category' => 'auth',
            'action' => 'password_reset_completed',
            'entity_type' => 'user',
            'entity_id' => $user->id,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return response()->json([
            'data' => [
                'reset' => true,
            ],
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }
}
