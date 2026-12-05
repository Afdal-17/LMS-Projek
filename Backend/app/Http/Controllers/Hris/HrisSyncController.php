<?php

namespace App\Http\Controllers\Hris;

use App\Http\Controllers\Controller;
use App\Jobs\ProcessHrisSync;
use App\Models\HrisSyncLog;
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

        app(\App\Services\Audit\AuditLogger::class)->record(
            eventCategory: 'hris',
            action: 'manual_sync_triggered',
            entityType: 'hris_sync',
            entityId: null,
            newValues: [
                'records' => count($validated['records']),
                'trigger_type' => $triggerType,
                'reconcile' => $reconcile,
            ],
        );

        ProcessHrisSync::dispatch(
            $validated['records'],
            $triggerType,
            $request->user()->id,
            $reconcile
        );

        return response()->json([
            'data' => [
                'queued' => true,
                'records' => count($validated['records']),
                'trigger_type' => $triggerType,
                'reconcile' => $reconcile,
            ],
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->header('Accept-Language', 'id'),
            ],
        ], 202);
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
}
