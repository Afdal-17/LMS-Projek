<?php

namespace App\Http\Controllers\Sop;

use App\Http\Controllers\Controller;
use App\Models\LearningAssignment;
use App\Models\SopVersion;
use App\Services\Sop\SopWorkflowService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;

class SopAcknowledgementController extends Controller
{
    public function __construct(private SopWorkflowService $service)
    {
    }

    /**
     * GET /api/v1/sop-assignments/my — SOP published yang menunggu konfirmasi saya.
     */
    public function myAssignments(Request $request)
    {
        $employee = $request->user()->employee;

        if (! $employee) {
            return response()->json([
                'data' => [],
                'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id'), 'total' => 0],
            ]);
        }

        $locale = $request->attributes->get('locale', 'id');

        $items = $this->service->pendingFor($employee)->map(function (LearningAssignment $assignment) use ($locale, $request) {
            $version = $assignment->sopVersion;
            $sop = $version->sop;

            $url = Storage::disk('local')->exists($version->file_storage_key)
                ? URL::temporarySignedRoute('sops.file', now()->addMinutes(10), [
                    'id' => $sop->id,
                    'versionId' => $version->id,
                ])
                : null;

            return [
                'assignment_id' => $assignment->id,
                'sop_id' => $sop->id,
                'sop_code' => $sop->sop_code,
                'title' => $locale === 'en' ? $sop->title_en : $sop->title_id,
                'version_id' => $version->id,
                'version_number' => $version->version_number,
                'effective_date' => $version->effective_date?->toDateString(),
                'due_at' => $assignment->due_at?->toISOString(),
                'status' => $assignment->status,
                'requires_assessment' => $sop->requires_assessment,
                'file_url' => $url,
            ];
        })->values();

        return response()->json([
            'data' => $items,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $locale,
                'total' => $items->count(),
            ],
        ]);
    }

    /**
     * POST /api/v1/sop-versions/{versionId}/acknowledge
     */
    public function acknowledge(Request $request, string $versionId)
    {
        $employee = $request->user()->employee;

        if (! $employee) {
            return response()->json([
                'error' => [
                    'code' => 'EMPLOYEE_NOT_LINKED',
                    'message' => __('api.sop.employee_not_linked'),
                    'details' => (object) [],
                ],
            ], 409);
        }

        $version = SopVersion::with('sop')->find($versionId);

        if (! $version) {
            return response()->json([
                'error' => ['code' => 'SOP_VERSION_NOT_FOUND', 'message' => __('api.sop.version_not_found'), 'details' => (object) []],
            ], 404);
        }

        $ack = $this->service->acknowledge($version, $employee, [
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return response()->json([
            'data' => [
                'id' => $ack->id,
                'sop_id' => $version->sop_id,
                'sop_code' => $version->sop->sop_code,
                'version_number' => $version->version_number,
                'acknowledged_at' => $ack->acknowledged_at?->toISOString(),
                'requires_assessment' => (bool) $version->sop->requires_assessment,
                'assignment_completed' => ! $version->sop->requires_assessment,
            ],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ], 201);
    }
}
