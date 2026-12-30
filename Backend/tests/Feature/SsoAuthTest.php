<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\SystemSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class SsoAuthTest extends TestCase
{
    use RefreshDatabase;

    private function seedSsoSettings(bool $enabled = true): void
    {
        $entries = [
            'sso.enabled' => $enabled ? 'true' : 'false',
            'sso.provider_name' => 'Google Workspace',
            'sso.client_id' => 'test-client-id',
            'sso.client_secret' => 'test-client-secret',
            'sso.authorize_url' => 'https://idp.example.com/oauth2/auth',
            'sso.token_url' => 'https://idp.example.com/oauth2/token',
            'sso.userinfo_url' => 'https://idp.example.com/oauth2/userinfo',
            'sso.scopes' => 'openid email profile',
        ];

        foreach ($entries as $key => $value) {
            $setting = new SystemSetting;
            $setting->key = $key;
            $setting->value = $value;
            $setting->save();
        }
    }

    public function test_sso_status_is_unconfigured_by_default(): void
    {
        $response = $this->getJson('/api/v1/auth/sso/status');

        $response->assertOk()
            ->assertJsonPath('data.enabled', false)
            ->assertJsonPath('data.configured', false);
    }

    public function test_sso_status_and_redirect_use_system_settings(): void
    {
        $this->seedSsoSettings(true);

        $this->getJson('/api/v1/auth/sso/status')
            ->assertOk()
            ->assertJsonPath('data.enabled', true)
            ->assertJsonPath('data.configured', true)
            ->assertJsonPath('data.provider_name', 'Google Workspace');

        $redirectResponse = $this->get('/api/v1/auth/sso/redirect?origin=http://localhost:3000');
        $redirectResponse->assertStatus(302);

        $location = (string) $redirectResponse->headers->get('Location');
        $this->assertStringStartsWith('https://idp.example.com/oauth2/auth?', $location);
        $this->assertStringContainsString('client_id=test-client-id', $location);
        $this->assertStringContainsString('response_type=code', $location);
    }

    public function test_sso_callback_authenticates_active_user_and_records_audit_log(): void
    {
        $this->seed();
        $this->seedSsoSettings(true);

        Http::fake([
            'https://idp.example.com/oauth2/token' => Http::response([
                'access_token' => 'fake-access-token',
                'token_type' => 'Bearer',
            ], 200),
            'https://idp.example.com/oauth2/userinfo' => Http::response([
                'email' => 'it.dev@lms.local',
                'name' => 'IT Developer',
            ], 200),
        ]);

        $response = $this->withSession([
            'sso_state' => 'valid-state-token',
            'sso_frontend_origin' => 'http://localhost:3000',
            'sso_redirect_uri' => 'http://localhost:3000/api/v1/auth/sso/callback',
        ])->get('/api/v1/auth/sso/callback?state=valid-state-token&code=auth-code-123');

        $response->assertRedirect('http://localhost:3000/login?sso=success');
        $this->assertAuthenticatedAs(User::where('email', 'it.dev@lms.local')->firstOrFail());

        $this->assertTrue(
            AuditLog::where('action', 'sso_login_success')->exists()
        );
    }

    public function test_sso_callback_rejects_inactive_user_and_invalid_state(): void
    {
        $this->seed();
        $this->seedSsoSettings(true);

        // Invalid state
        $this->withSession([
            'sso_state' => 'expected-state',
            'sso_frontend_origin' => 'http://localhost:3000',
        ])->get('/api/v1/auth/sso/callback?state=wrong-state&code=auth-code-123')
            ->assertRedirect('http://localhost:3000/login?sso_error=invalid_state');

        $this->assertGuest();

        // Inactive user
        $user = User::where('email', 'it.dev@lms.local')->firstOrFail();
        $user->forceFill(['is_active' => false])->save();

        Http::fake([
            'https://idp.example.com/oauth2/token' => Http::response(['access_token' => 'token'], 200),
            'https://idp.example.com/oauth2/userinfo' => Http::response(['email' => 'it.dev@lms.local'], 200),
        ]);

        $this->withSession([
            'sso_state' => 'valid-state',
            'sso_frontend_origin' => 'http://localhost:3000',
        ])->get('/api/v1/auth/sso/callback?state=valid-state&code=auth-code-123')
            ->assertRedirect('http://localhost:3000/login?sso_error=account_inactive');

        $this->assertGuest();
        $this->assertTrue(
            AuditLog::where('action', 'login_rejected_inactive')->where('actor_user_id', $user->id)->exists()
        );
    }

    public function test_superadmin_can_update_sso_setting_with_uuid_safe_audit_log(): void
    {
        $this->seed();
        $admin = User::where('email', 'admin@lms.local')->firstOrFail();

        $this->actingAs($admin)
            ->putJson('/api/v1/system-settings/sso.enabled', ['value' => 'true'])
            ->assertOk()
            ->assertJsonPath('data.key', 'sso.enabled')
            ->assertJsonPath('data.value', 'true');

        $log = AuditLog::where('action', 'setting_updated')->latest()->first();
        $this->assertNotNull($log);
        $this->assertNull($log->entity_id);
        $this->assertSame('sso.enabled', $log->new_values['key'] ?? null);
    }
}
