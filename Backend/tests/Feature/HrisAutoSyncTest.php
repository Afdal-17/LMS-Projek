<?php

namespace Tests\Feature;

use App\Models\HrisSyncLog;
use App\Models\SystemSetting;
use Carbon\Carbon;
use Database\Seeders\HrisFieldMappingSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class HrisAutoSyncTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    private function setSetting(string $key, string $value): void
    {
        $setting = SystemSetting::find($key);

        if (! $setting) {
            $setting = new SystemSetting;
            $setting->key = $key;
        }

        $setting->value = $value;
        $setting->save();
    }

    private function freezeAtScheduledTime(string $schedule = '02:00'): void
    {
        Carbon::setTestNow(Carbon::parse("2026-12-28 {$schedule}:00", 'Asia/Jakarta'));
        $this->setSetting('hris_auto_sync', 'true');
        $this->setSetting('hris_schedule', $schedule);
        $this->setSetting('hris_timezone', 'Asia/Jakarta');
        $this->setSetting('hris_api_url', 'https://hris.test/feed');
    }

    public function test_auto_sync_skipped_when_disabled(): void
    {
        Http::fake();
        Carbon::setTestNow(Carbon::parse('2026-12-28 02:00:00', 'Asia/Jakarta'));

        $this->setSetting('hris_auto_sync', 'false');
        $this->setSetting('hris_schedule', '02:00');
        $this->setSetting('hris_timezone', 'Asia/Jakarta');
        $this->setSetting('hris_api_url', 'https://hris.test/feed');

        $this->artisan('hris:auto-sync')->assertExitCode(0);

        Http::assertNothingSent();
        $this->assertDatabaseCount('hris_sync_logs', 0);
    }

    public function test_auto_sync_fetches_and_syncs_at_schedule_time(): void
    {
        $this->seed(HrisFieldMappingSeeder::class);
        $this->freezeAtScheduledTime();
        $this->setSetting('hris_api_key', 'rahasia-123');

        Http::fake([
            'https://hris.test/feed' => Http::response([
                'records' => [[
                    'employee_id' => 'HRIS-AUTO-1',
                    'full_name' => 'Karyawan Auto Sync',
                    'work_email' => 'auto.sync@lms.local',
                    'employment_status' => 'active',
                ]],
            ], 200),
        ]);

        $this->artisan('hris:auto-sync')->assertExitCode(0);

        Http::assertSent(fn (Request $request) => $request->url() === 'https://hris.test/feed'
            && $request->hasHeader('Authorization', 'Bearer rahasia-123'));

        $this->assertDatabaseHas('employees', [
            'external_hris_id' => 'HRIS-AUTO-1',
            'full_name' => 'Karyawan Auto Sync',
            'work_email' => 'auto.sync@lms.local',
        ]);
        $this->assertDatabaseHas('users', ['email' => 'auto.sync@lms.local']);
        $this->assertDatabaseHas('hris_sync_logs', [
            'trigger_type' => 'scheduled',
            'status' => 'completed',
            'total_records' => 1,
            'succeeded_records' => 1,
        ]);
    }

    public function test_auto_sync_logs_failure_when_feed_unreachable(): void
    {
        $this->freezeAtScheduledTime();

        Http::fake([
            'https://hris.test/feed' => Http::response('server error', 500),
        ]);

        $this->artisan('hris:auto-sync')->assertExitCode(1);

        $this->assertDatabaseHas('hris_sync_logs', [
            'trigger_type' => 'scheduled',
            'status' => 'failed',
            'total_records' => 0,
        ]);

        $log = HrisSyncLog::where('trigger_type', 'scheduled')->firstOrFail();
        $this->assertStringContainsString('fetch_error', (string) $log->error_details);
    }

    public function test_auto_sync_ignores_empty_feed_to_protect_employees(): void
    {
        $this->freezeAtScheduledTime();

        Http::fake([
            'https://hris.test/feed' => Http::response(['records' => []], 200),
        ]);

        $this->artisan('hris:auto-sync')->assertExitCode(1);

        // Feed kosong ditolak — tidak ada rekonsiliasi yang menonaktifkan karyawan
        $this->assertDatabaseCount('hris_sync_logs', 1);
        $this->assertDatabaseHas('hris_sync_logs', ['trigger_type' => 'scheduled', 'status' => 'failed']);
    }
}
