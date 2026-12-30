<?php

namespace App\Console\Commands;

use App\Models\HrisSyncLog;
use App\Models\SystemSetting;
use App\Services\Hris\HrisSyncService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Throwable;

/**
 * Sinkronisasi HRIS otomatis (pull) — integrasi HRIS.
 *
 * Membaca pengaturan di system_settings:
 * - hris_auto_sync  : 'true' untuk mengaktifkan (default nonaktif)
 * - hris_schedule   : jam eksekusi 'HH:MM'
 * - hris_timezone   : zona waktu jadwal (default Asia/Jakarta)
 * - hris_api_url    : URL feed HRIS (wajib bila auto-sync aktif)
 * - hris_api_key    : API key untuk header Authorization: Bearer
 *
 * Feed ditarik lalu disinkronkan lewat pipeline HrisSyncService yang sama
 * dengan sinkronisasi manual (reconcile=true sesuai spesifikasi).
 */
class HrisAutoSync extends Command
{
    protected $signature = 'hris:auto-sync';

    protected $description = 'Tarik feed HRIS terjadwal sesuai pengaturan auto-sync di system_settings';

    public function handle(HrisSyncService $syncService): int
    {
        $settings = SystemSetting::pluck('value', 'key');

        if (($settings['hris_auto_sync'] ?? null) !== 'true') {
            return self::SUCCESS; // auto-sync nonaktif — dilewati senyap
        }

        $timezone = trim((string) ($settings['hris_timezone'] ?? '')) ?: 'Asia/Jakarta';
        $schedule = trim((string) ($settings['hris_schedule'] ?? ''));

        if ($schedule === '' || now($timezone)->format('H:i') !== $schedule) {
            return self::SUCCESS; // belum waktunya — dilewati senyap
        }

        $url = trim((string) ($settings['hris_api_url'] ?? ''));

        if ($url === '') {
            $this->warn('Auto-sync aktif tetapi hris_api_url belum diisi — dilewati.');

            return self::SUCCESS;
        }

        try {
            $request = Http::timeout(30);
            $apiKey = trim((string) ($settings['hris_api_key'] ?? ''));

            if ($apiKey !== '') {
                $request = $request->withToken($apiKey);
            }

            $payload = $request->get($url)->throw()->json();
            $records = $this->extractRecords($payload);

            if ($records === null) {
                throw new \RuntimeException('Feed HRIS tidak berisi daftar records yang valid (array, atau kunci records/data).');
            }
        } catch (Throwable $e) {
            HrisSyncLog::create([
                'trigger_type' => 'scheduled',
                'status' => 'failed',
                'started_at' => now(),
                'finished_at' => now(),
                'total_records' => 0,
                'succeeded_records' => 0,
                'failed_records' => 0,
                'skipped_records' => 0,
                'error_details' => json_encode(['fetch_error' => $e->getMessage()], JSON_UNESCAPED_UNICODE),
            ]);

            $this->error("Gagal menarik feed HRIS: {$e->getMessage()}");

            return self::FAILURE;
        }

        $log = $syncService->sync($records, 'scheduled');

        $this->info(sprintf(
            'Sinkronisasi terjadwal: total=%d succeeded=%d skipped=%d failed=%d',
            $log->total_records,
            $log->succeeded_records,
            $log->skipped_records,
            $log->failed_records,
        ));

        return self::SUCCESS;
    }

    /**
     * Normalisasi payload feed: array records langsung, atau kunci records/data.
     * Array kosong ditolak (null) agar reconcile tidak menonaktifkan semua karyawan.
     *
     * @return array<int, array<string, mixed>>|null
     */
    private function extractRecords(mixed $payload): ?array
    {
        if (! is_array($payload) || $payload === []) {
            return null;
        }

        if (array_is_list($payload)) {
            return $payload;
        }

        foreach (['records', 'data'] as $key) {
            $value = $payload[$key] ?? null;

            if (is_array($value) && $value !== [] && array_is_list($value)) {
                return $value;
            }
        }

        return null;
    }
}
