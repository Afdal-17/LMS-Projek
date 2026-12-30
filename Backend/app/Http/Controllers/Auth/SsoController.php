<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\SystemSetting;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class SsoController extends Controller
{
    /**
     * GET /api/v1/auth/sso/status — status ketersediaan SSO perusahaan (publik).
     */
    public function status(Request $request)
    {
        $cfg = $this->resolveConfig();

        return response()->json([
            'data' => [
                'enabled' => $cfg['enabled'],
                'configured' => $cfg['configured'],
                'provider_name' => $cfg['provider_name'],
            ],
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }

    /**
     * GET /api/v1/auth/sso/redirect — arahkan pengguna ke Identity Provider OIDC/OAuth2.
     */
    public function redirect(Request $request)
    {
        $cfg = $this->resolveConfig();
        $frontendOrigin = $this->resolveSafeFrontendOrigin($request->query('origin'));

        if (! $cfg['enabled'] || ! $cfg['configured']) {
            return redirect()->away("{$frontendOrigin}/login?sso_error=not_configured");
        }

        $state = Str::random(40);
        $redirectUri = $cfg['redirect_uri'] ?: "{$frontendOrigin}/api/v1/auth/sso/callback";

        $request->session()->put([
            'sso_state' => $state,
            'sso_frontend_origin' => $frontendOrigin,
            'sso_redirect_uri' => $redirectUri,
        ]);

        $separator = str_contains($cfg['authorize_url'], '?') ? '&' : '?';
        $query = http_build_query([
            'client_id' => $cfg['client_id'],
            'redirect_uri' => $redirectUri,
            'response_type' => 'code',
            'scope' => $cfg['scopes'] ?: 'openid email profile',
            'state' => $state,
        ]);

        return redirect()->away($cfg['authorize_url'].$separator.$query);
    }

    /**
     * GET /api/v1/auth/sso/callback — tangani callback OIDC/OAuth2 dari Identity Provider.
     */
    public function callback(Request $request)
    {
        $frontendOrigin = $this->resolveSafeFrontendOrigin(
            $request->session()->pull('sso_frontend_origin')
        );
        $expectedState = $request->session()->pull('sso_state');
        $redirectUri = $request->session()->pull('sso_redirect_uri')
            ?: "{$frontendOrigin}/api/v1/auth/sso/callback";

        if ($request->filled('error')) {
            return redirect()->away("{$frontendOrigin}/login?sso_error=idp_denied");
        }

        $state = (string) $request->query('state', '');
        $code = (string) $request->query('code', '');

        if (! $expectedState || ! hash_equals((string) $expectedState, $state) || $code === '') {
            return redirect()->away("{$frontendOrigin}/login?sso_error=invalid_state");
        }

        $cfg = $this->resolveConfig();
        if (! $cfg['enabled'] || ! $cfg['configured']) {
            return redirect()->away("{$frontendOrigin}/login?sso_error=not_configured");
        }

        $tokenResponse = Http::asForm()->timeout(15)->post($cfg['token_url'], [
            'grant_type' => 'authorization_code',
            'code' => $code,
            'redirect_uri' => $cfg['redirect_uri'] ?: $redirectUri,
            'client_id' => $cfg['client_id'],
            'client_secret' => $cfg['client_secret'],
        ]);

        if (! $tokenResponse->successful()) {
            return redirect()->away("{$frontendOrigin}/login?sso_error=token_exchange_failed");
        }

        $accessToken = (string) $tokenResponse->json('access_token', '');
        if ($accessToken === '') {
            return redirect()->away("{$frontendOrigin}/login?sso_error=token_exchange_failed");
        }

        $userInfoResponse = Http::withToken($accessToken)->timeout(15)->get($cfg['userinfo_url']);
        if (! $userInfoResponse->successful()) {
            return redirect()->away("{$frontendOrigin}/login?sso_error=userinfo_failed");
        }

        $profile = $userInfoResponse->json();
        $email = $profile['email'] ?? $profile['preferred_username'] ?? $profile['upn'] ?? null;
        if (! is_string($email) || trim($email) === '') {
            return redirect()->away("{$frontendOrigin}/login?sso_error=email_missing");
        }

        $normalizedEmail = strtolower(trim($email));
        $user = User::whereRaw('LOWER(email) = ?', [$normalizedEmail])->first();

        if (! $user) {
            AuditLog::create([
                'actor_user_id' => null,
                'event_category' => 'auth',
                'action' => 'sso_login_failed',
                'entity_type' => 'user',
                'entity_id' => null,
                'new_values' => ['email' => $normalizedEmail, 'reason' => 'user_not_found'],
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]);

            return redirect()->away("{$frontendOrigin}/login?sso_error=user_not_found");
        }

        if (! $user->is_active) {
            AuditLog::create([
                'actor_user_id' => $user->id,
                'event_category' => 'auth',
                'action' => 'login_rejected_inactive',
                'entity_type' => 'user',
                'entity_id' => $user->id,
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]);

            return redirect()->away("{$frontendOrigin}/login?sso_error=account_inactive");
        }

        Auth::login($user);
        $request->session()->regenerate();
        $user->forceFill(['last_login_at' => now()])->save();

        AuditLog::create([
            'actor_user_id' => $user->id,
            'event_category' => 'auth',
            'action' => 'sso_login_success',
            'entity_type' => 'user',
            'entity_id' => $user->id,
            'new_values' => ['provider' => $cfg['provider_name']],
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return redirect()->away("{$frontendOrigin}/login?sso=success");
    }

    /**
     * Gabungkan konfigurasi SSO dari SystemSetting (prioritas) dan config/services.php.
     */
    private function resolveConfig(): array
    {
        $rows = SystemSetting::whereIn('key', [
            'sso.enabled',
            'sso.provider_name',
            'sso.client_id',
            'sso.client_secret',
            'sso.authorize_url',
            'sso.token_url',
            'sso.userinfo_url',
            'sso.scopes',
            'sso.redirect_uri',
        ])->pluck('value', 'key');

        $fallback = config('services.sso', []);

        $enabledRaw = $rows->has('sso.enabled')
            ? $rows->get('sso.enabled')
            : ($fallback['enabled'] ?? false);
        $enabled = filter_var($enabledRaw, FILTER_VALIDATE_BOOLEAN);

        $providerName = trim((string) ($rows->get('sso.provider_name') ?: ($fallback['provider_name'] ?? 'SSO Perusahaan')));
        $clientId = trim((string) ($rows->get('sso.client_id') ?: ($fallback['client_id'] ?? '')));
        $clientSecret = trim((string) ($rows->get('sso.client_secret') ?: ($fallback['client_secret'] ?? '')));
        $authorizeUrl = trim((string) ($rows->get('sso.authorize_url') ?: ($fallback['authorize_url'] ?? '')));
        $tokenUrl = trim((string) ($rows->get('sso.token_url') ?: ($fallback['token_url'] ?? '')));
        $userinfoUrl = trim((string) ($rows->get('sso.userinfo_url') ?: ($fallback['userinfo_url'] ?? '')));
        $scopes = trim((string) ($rows->get('sso.scopes') ?: ($fallback['scopes'] ?? 'openid email profile')));
        $redirectUri = trim((string) ($rows->get('sso.redirect_uri') ?: ($fallback['redirect_uri'] ?? '')));

        $configured = $clientId !== ''
            && $clientSecret !== ''
            && $authorizeUrl !== ''
            && $tokenUrl !== ''
            && $userinfoUrl !== '';

        return [
            'enabled' => $enabled,
            'configured' => $configured,
            'provider_name' => $providerName !== '' ? $providerName : 'SSO Perusahaan',
            'client_id' => $clientId,
            'client_secret' => $clientSecret,
            'authorize_url' => $authorizeUrl,
            'token_url' => $tokenUrl,
            'userinfo_url' => $userinfoUrl,
            'scopes' => $scopes,
            'redirect_uri' => $redirectUri,
        ];
    }

    /**
     * Validasi origin frontend agar aman dari open redirect.
     */
    private function resolveSafeFrontendOrigin(mixed $candidate): string
    {
        $defaultOrigin = rtrim((string) config('services.sso.frontend_url', 'http://localhost:3000'), '/');
        if (! is_string($candidate) || trim($candidate) === '') {
            return $defaultOrigin;
        }

        $parsed = parse_url(trim($candidate));
        if (! is_array($parsed) || empty($parsed['scheme']) || empty($parsed['host'])) {
            return $defaultOrigin;
        }

        $scheme = strtolower($parsed['scheme']);
        if (! in_array($scheme, ['http', 'https'], true)) {
            return $defaultOrigin;
        }

        $allowedHosts = array_filter([
            'localhost',
            '127.0.0.1',
            parse_url($defaultOrigin, PHP_URL_HOST),
            parse_url((string) config('app.url'), PHP_URL_HOST),
        ]);

        if (! in_array(strtolower($parsed['host']), array_map('strtolower', $allowedHosts), true)) {
            return $defaultOrigin;
        }

        $port = isset($parsed['port']) ? ':'.$parsed['port'] : '';

        return "{$scheme}://{$parsed['host']}{$port}";
    }
}
