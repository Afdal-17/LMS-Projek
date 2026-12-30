<?php

namespace App\Http\Controllers\Hris;

use App\Http\Controllers\Controller;
use App\Jobs\ProcessHrisSync;
use App\Models\HrisSyncLog;
use App\Models\SystemSetting;
use App\Services\Audit\AuditLogger;
use Illuminate\Http\Request;

class HrisSyncController extends Controller
{
    /**
     * POST /api/v1/hris/sync — Superadmin / pemegang izin hris.sync.
     * Payload feed divalidasi sebelum dimasukkan ke antrean pemrosesan.
     */
    public function sync(Request $request)
    {
        $validated = $request->validate([
            'records' => ['required', 'array', 'min:1'],
            'records.*.employee_id' => ['required', 'string'],
            'records.*.full_name' => ['required', 'string'],
            'records.*.work_email' => ['required', 'email'],
            'records.*.employment_status' => ['nullable', 'string'],
            'trigger_type' => ['nullable', 'in:manual,scheduled,webhook'],
            'reconcile' => ['nullable', 'boolean'],
        ]);

        $triggerType = $validated['trigger_type'] ?? 'manual';
        $reconcile = (bool) ($validated['reconcile'] ?? true);

        // $validated['records'] hanya berisi field yang divalidasi (excludeUnvalidatedArrayKeys),
        // sedangkan service membutuhkan seluruh field feed (department_id, position_name, manager_id, dst).
        $records = $request->input('records');

        app(AuditLogger::class)->record(
            eventCategory: 'hris',
            action: 'manual_sync_triggered',
            entityType: 'hris_sync',
            entityId: null,
            newValues: [
                'records' => count($records),
                'trigger_type' => $triggerType,
                'reconcile' => $reconcile,
            ],
        );

        if ($triggerType === 'manual') {
            ProcessHrisSync::dispatchSync(
                $records,
                $triggerType,
                $request->user()->id,
                $reconcile
            );
        } else {
            ProcessHrisSync::dispatch(
                $records,
                $triggerType,
                $request->user()->id,
                $reconcile
            );
        }

        return response()->json([
            'data' => [
                'queued' => $triggerType !== 'manual',
                'synced' => $triggerType === 'manual',
                'records' => count($records),
                'trigger_type' => $triggerType,
                'reconcile' => $reconcile,
            ],
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->header('Accept-Language', 'id'),
            ],
        ], $triggerType === 'manual' ? 200 : 202);
    }

    /**
     * GET /api/v1/hris/sync-logs
     */
    public function logs(Request $request)
    {
        $logs = HrisSyncLog::with('triggeredBy:id,email')
            ->orderByDesc('started_at')
            ->paginate(20);

        return response()->json([
            'data' => $logs->items(),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->header('Accept-Language', 'id'),
                'current_page' => $logs->currentPage(),
                'per_page' => $logs->perPage(),
                'total' => $logs->total(),
                'last_page' => $logs->lastPage(),
            ],
        ]);
    }

    /**
     * POST /api/v1/hris/webhook — penerima webhook HRIS dengan validasi signature HMAC (Bab 13).
     */
    public function webhook(Request $request)
    {
        $secret = SystemSetting::where('key', 'hris_webhook_secret')->value('value');
        $signature = $request->header('X-HRIS-Signature');

        if ($secret) {
            $expected = hash_hmac('sha256', $request->getContent(), (string) $secret);
            if (! $signature || ! hash_equals($expected, $signature)) {
                return response()->json([
                    'error' => [
                        'code' => 'INVALID_WEBHOOK_SIGNATURE',
                        'message' => 'Signature webhook HRIS tidak valid.',
                        'details' => (object) [],
                    ],
                ], 401);
            }
        }

        $validated = $request->validate([
            'records' => ['required', 'array', 'min:1'],
            'records.*.employee_id' => ['required', 'string'],
            'records.*.full_name' => ['required', 'string'],
            'records.*.work_email' => ['required', 'email'],
            'records.*.employment_status' => ['nullable', 'string'],
            'reconcile' => ['nullable', 'boolean'],
        ]);

        ProcessHrisSync::dispatch(
            $request->input('records'),
            'webhook',
            null,
            (bool) ($validated['reconcile'] ?? false)
        );

        return response()->json([
            'data' => [
                'accepted' => true,
                'records' => count($validated['records']),
                'trigger_type' => 'webhook',
            ],
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ], 202);
    }
}
