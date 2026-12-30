<?php

namespace App\Http\Controllers\Assessment;

use App\Http\Controllers\Controller;
use App\Models\AssessmentAttempt;
use App\Models\RemedialAssignment;
use App\Services\Audit\AuditLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class RemedialController extends Controller
{
    /** GET /api/v1/remedials — daftar penugasan remedial. */
    public function index(Request $request)
    {
        $validated = $request->validate([
            'status' => ['nullable', 'in:unscheduled,scheduled'],
            'assessment_id' => ['nullable', 'uuid'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $locale = $request->attributes->get('locale', 'id');

        $query = RemedialAssignment::with(['employee:id,full_name', 'assessment:id,code,title_id,title_en']);

        if (! empty($validated['status'])) {
            $query->where('status', $validated['status']);
        }
        if (! empty($validated['assessment_id'])) {
            $query->where('assessment_id', $validated['assessment_id']);
        }

        $remedials = $query->orderByDesc('created_at')->paginate($validated['per_page'] ?? 50);

        return response()->json([
            'data' => $remedials->getCollection()->map(fn (RemedialAssignment $remedial) => [
                'id' => $remedial->id,
                'employee_id' => $remedial->employee_id,
                'name' => $remedial->employee?->full_name,
                'assessment_id' => $remedial->assessment_id,
                'assessment' => $locale === 'en'
                    ? ($remedial->assessment?->title_en ?? $remedial->assessment?->title_id)
                    : $remedial->assessment?->title_id,
                'last_score' => $remedial->last_score !== null ? (float) $remedial->last_score : null,
                'due_at' => $remedial->due_at?->toDateString(),
                'status' => $remedial->status,
            ]),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $locale,
                'current_page' => $remedials->currentPage(),
                'per_page' => $remedials->perPage(),
                'total' => $remedials->total(),
                'last_page' => $remedials->lastPage(),
            ],
        ]);
    }

    /** POST /api/v1/remedials — tambah / jadwalkan remedial. */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'employee_id' => ['required', 'uuid', 'exists:employees,id'],
            'assessment_id' => ['required', 'uuid', 'exists:assessments,id'],
            'due_at' => ['nullable', 'date'],
            'status' => ['nullable', 'in:unscheduled,scheduled'],
        ]);

        $status = $validated['status'] ?? (! empty($validated['due_at']) ? 'scheduled' : 'unscheduled');

        $lastScore = AssessmentAttempt::where('employee_id', $validated['employee_id'])
            ->where('assessment_id', $validated['assessment_id'])
            ->whereNotNull('submitted_at')
            ->orderByDesc('submitted_at')
            ->value('score');

        $remedial = RemedialAssignment::create([
            'id' => (string) Str::uuid(),
            'employee_id' => $validated['employee_id'],
            'assessment_id' => $validated['assessment_id'],
            'last_score' => $lastScore,
            'due_at' => $validated['due_at'] ?? null,
            'status' => $status,
        ]);

        app(AuditLogger::class)->record('assessment', 'remedial_created', 'remedial', $remedial->id, null, $validated);

        return response()->json(['data' => $remedial], 201);
    }

    /** PATCH /api/v1/remedials/{id} — ubah jadwal / status remedial. */
    public function update(Request $request, string $id)
    {
        $remedial = RemedialAssignment::find($id);
        if (! $remedial) {
            return response()->json(['error' => ['code' => 'REMEDIAL_NOT_FOUND', 'message' => __('api.not_found')]], 404);
        }

        $validated = $request->validate([
            'due_at' => ['sometimes', 'nullable', 'date'],
            'status' => ['sometimes', 'in:unscheduled,scheduled'],
        ]);

        if (array_key_exists('due_at', $validated) && $validated['due_at'] !== null && ! isset($validated['status'])) {
            $validated['status'] = 'scheduled';
        }

        $old = $remedial->only(array_keys($validated));
        $remedial->update($validated);

        app(AuditLogger::class)->record('assessment', 'remedial_updated', 'remedial', $id, $old, $validated);

        return response()->json([
            'data' => $remedial->fresh(),
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }
}
