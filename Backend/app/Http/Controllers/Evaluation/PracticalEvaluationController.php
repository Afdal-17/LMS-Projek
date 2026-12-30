<?php

namespace App\Http\Controllers\Evaluation;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Models\EmployeeManager;
use App\Models\Notification;
use App\Models\PracticalEvaluation;
use App\Models\PracticalEvaluationItem;
use App\Services\Audit\AuditLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PracticalEvaluationController extends Controller
{
    /** GET /api/v1/practical-evaluations — daftar evaluasi praktik. */
    public function index(Request $request)
    {
        $validated = $request->validate([
            'employee_id' => ['nullable', 'uuid'],
            'evaluator_employee_id' => ['nullable', 'uuid'],
            'status' => ['nullable', 'in:draft,submitted,published,corrected,re_evaluation_scheduled'],
            'rubric_id' => ['nullable', 'uuid'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = PracticalEvaluation::with([
            'employee', 'evaluator', 'rubric', 'recommendedLevel', 'items',
        ])->orderBy('submitted_at', 'desc');

        $this->applyScope($query, $request);

        if (! empty($validated['employee_id'])) {
            $query->where('employee_id', $validated['employee_id']);
        }
        if (! empty($validated['evaluator_employee_id'])) {
            $query->where('evaluator_employee_id', $validated['evaluator_employee_id']);
        }
        if (! empty($validated['status'])) {
            $query->where('overall_result', $validated['status']);
        }
        if (! empty($validated['rubric_id'])) {
            $query->where('rubric_id', $validated['rubric_id']);
        }

        $evaluations = $query->paginate($validated['per_page'] ?? 15);

        return response()->json([
            'data' => $evaluations->items(),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
                'current_page' => $evaluations->currentPage(),
                'per_page' => $evaluations->perPage(),
                'total' => $evaluations->total(),
                'last_page' => $evaluations->lastPage(),
            ],
        ]);
    }

    /** POST /api/v1/practical-evaluations — buat evaluasi praktik baru. */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'employee_id' => ['required', 'uuid', 'exists:employees,id'],
            'evaluator_employee_id' => ['required', 'uuid', 'exists:employees,id'],
            'rubric_id' => ['required', 'uuid', 'exists:evaluation_rubrics,id'],
            'recommended_level_id' => ['sometimes', 'nullable', 'uuid', 'exists:competency_levels,id'],
            'overall_result' => ['sometimes', 'in:draft,submitted,published,corrected,re_evaluation_scheduled'],
            'evaluator_notes' => ['sometimes', 'nullable', 'string'],
            'improvement_recommendations' => ['sometimes', 'nullable', 'string'],
            'evidence_storage_key' => ['sometimes', 'nullable', 'string'],
            're_evaluation_scheduled_at' => ['sometimes', 'nullable', 'date'],
            'is_published_to_employee' => ['sometimes', 'boolean'],
            'correction_of_id' => ['sometimes', 'nullable', 'uuid', 'exists:practical_evaluations,id'],
            'items' => ['sometimes', 'array'],
            'items.*.criterion_code' => ['sometimes', 'required_with:items', 'string', 'max:100'],
            'items.*.criterion_label' => ['sometimes', 'required_with:items', 'string', 'max:255'],
            'items.*.score' => ['sometimes', 'required_with:items', 'numeric', 'min:0', 'max:100'],
            'items.*.observation_notes' => ['sometimes', 'nullable', 'string'],
        ]);

        return DB::transaction(function () use ($validated, $request) {
            $evaluation = PracticalEvaluation::create([
                'id' => (string) Str::uuid(),
                'employee_id' => $validated['employee_id'],
                'evaluator_employee_id' => $validated['evaluator_employee_id'],
                'rubric_id' => $validated['rubric_id'],
                'recommended_level_id' => $validated['recommended_level_id'] ?? null,
                'overall_result' => $validated['overall_result'] ?? 'draft',
                'evaluator_notes' => $validated['evaluator_notes'] ?? null,
                'improvement_recommendations' => $validated['improvement_recommendations'] ?? null,
                'evidence_storage_key' => $validated['evidence_storage_key'] ?? null,
                're_evaluation_scheduled_at' => $validated['re_evaluation_scheduled_at'] ?? null,
                'is_published_to_employee' => $validated['is_published_to_employee'] ?? false,
                'submitted_at' => $validated['overall_result'] === 'submitted' ? now() : null,
                'correction_of_id' => $validated['correction_of_id'] ?? null,
            ]);

            if (! empty($validated['items'])) {
                foreach ($validated['items'] as $item) {
                    PracticalEvaluationItem::create([
                        'id' => (string) Str::uuid(),
                        'practical_evaluation_id' => $evaluation->id,
                        'criterion_code' => $item['criterion_code'],
                        'criterion_label' => $item['criterion_label'],
                        'score' => $item['score'],
                        'observation_notes' => $item['observation_notes'] ?? null,
                    ]);
                }
            }

            app(AuditLogger::class)->record(
                'practical_evaluation', 'practical_evaluation_created', 'practical_evaluation', $evaluation->id, null, $validated
            );

            $evaluator = Employee::find($validated['evaluator_employee_id']);
            if ($evaluator?->user_id) {
                Notification::create([
                    'user_id' => $evaluator->user_id,
                    'event_type' => 'practical_evaluation_requested',
                    'title_id' => 'Permintaan Evaluasi Praktik',
                    'title_en' => 'Practical Evaluation Requested',
                    'body_id' => 'Anda ditugaskan untuk melakukan evaluasi praktik karyawan.',
                    'body_en' => 'You have been assigned to conduct a practical evaluation.',
                    'reference_type' => 'practical_evaluation',
                    'reference_id' => $evaluation->id,
                    'channel' => 'in_app',
                    'sent_at' => now(),
                ]);
            }

            return response()->json([
                'data' => $evaluation->fresh(['employee', 'evaluator', 'rubric', 'items']),
                'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
            ], 201);
        });
    }

    /** GET /api/v1/practical-evaluations/{id} — detail evaluasi praktik. */
    public function show(Request $request, string $id)
    {
        $evaluation = PracticalEvaluation::with([
            'employee', 'evaluator', 'rubric.competency', 'recommendedLevel', 'items',
            'correctionOf', 'corrections',
        ])->find($id);
        if (! $evaluation) {
            return $this->error('PRACTICAL_EVALUATION_NOT_FOUND', __('api.practical_evaluation.not_found'), 404);
        }

        if (! $this->canAccess($request, $evaluation)) {
            return $this->error('FORBIDDEN', __('api.forbidden'), 403);
        }

        return response()->json([
            'data' => $evaluation,
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** PATCH /api/v1/practical-evaluations/{id} — update evaluasi praktik. */
    public function update(Request $request, string $id)
    {
        $evaluation = PracticalEvaluation::find($id);
        if (! $evaluation) {
            return $this->error('PRACTICAL_EVALUATION_NOT_FOUND', __('api.practical_evaluation.not_found'), 404);
        }

        if ($evaluation->submitted_at !== null && $evaluation->overall_result !== 'draft') {
            return $this->error(
                'EVALUATION_IMMUTABLE',
                'Evaluasi yang sudah disubmit bersifat immutable. Buat record koreksi baru (correction_of_id).',
                422
            );
        }

        $validated = $request->validate([
            'recommended_level_id' => ['sometimes', 'nullable', 'uuid', 'exists:competency_levels,id'],
            'overall_result' => ['sometimes', 'in:draft,submitted,published,corrected,re_evaluation_scheduled'],
            'evaluator_notes' => ['sometimes', 'nullable', 'string'],
            'improvement_recommendations' => ['sometimes', 'nullable', 'string'],
            'evidence_storage_key' => ['sometimes', 'nullable', 'string'],
            're_evaluation_scheduled_at' => ['sometimes', 'nullable', 'date'],
            'is_published_to_employee' => ['sometimes', 'boolean'],
            'correction_of_id' => ['sometimes', 'nullable', 'uuid', 'exists:practical_evaluations,id'],
        ]);

        $old = $evaluation->only(array_keys($validated));
        $evaluation->update($validated);

        if (isset($validated['overall_result']) && $validated['overall_result'] === 'submitted' && ! $evaluation->submitted_at) {
            $evaluation->update(['submitted_at' => now()]);
        }

        app(AuditLogger::class)->record(
            'practical_evaluation', 'practical_evaluation_updated', 'practical_evaluation', $id, $old, $validated
        );

        return response()->json([
            'data' => $evaluation->fresh(['employee', 'evaluator', 'rubric', 'items']),
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** DELETE /api/v1/practical-evaluations/{id} — hapus evaluasi praktik. */
    public function destroy(Request $request, string $id)
    {
        $evaluation = PracticalEvaluation::find($id);
        if (! $evaluation) {
            return $this->error('PRACTICAL_EVALUATION_NOT_FOUND', __('api.practical_evaluation.not_found'), 404);
        }

        if ($evaluation->submitted_at !== null && $evaluation->overall_result !== 'draft') {
            return $this->error(
                'EVALUATION_IMMUTABLE',
                'Evaluasi yang sudah disubmit bersifat immutable. Buat record koreksi baru (correction_of_id).',
                422
            );
        }

        $evaluation->delete();

        app(AuditLogger::class)->record(
            'practical_evaluation', 'practical_evaluation_deleted', 'practical_evaluation', $id, null, null
        );

        return response()->json([
            'data' => ['id' => $id, 'deleted' => true],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** POST /api/v1/practical-evaluations/{id}/submit — submit evaluasi. */
    public function submit(Request $request, string $id)
    {
        $evaluation = PracticalEvaluation::find($id);
        if (! $evaluation) {
            return $this->error('PRACTICAL_EVALUATION_NOT_FOUND', __('api.practical_evaluation.not_found'), 404);
        }

        if ($evaluation->submitted_at !== null && $evaluation->overall_result !== 'draft') {
            return $this->error(
                'EVALUATION_IMMUTABLE',
                'Evaluasi yang sudah disubmit bersifat immutable. Buat record koreksi baru (correction_of_id).',
                422
            );
        }

        $evaluation->update([
            'overall_result' => 'submitted',
            'submitted_at' => now(),
        ]);

        return response()->json([
            'data' => ['id' => $evaluation->id, 'overall_result' => 'submitted', 'submitted_at' => $evaluation->submitted_at?->toISOString()],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** POST /api/v1/practical-evaluations/{id}/publish — publish evaluasi ke karyawan. */
    public function publish(Request $request, string $id)
    {
        $evaluation = PracticalEvaluation::find($id);
        if (! $evaluation) {
            return $this->error('PRACTICAL_EVALUATION_NOT_FOUND', __('api.practical_evaluation.not_found'), 404);
        }

        if ($evaluation->submitted_at !== null && $evaluation->overall_result !== 'draft') {
            return $this->error(
                'EVALUATION_IMMUTABLE',
                'Evaluasi yang sudah disubmit bersifat immutable. Buat record koreksi baru (correction_of_id).',
                422
            );
        }

        $evaluation->update(['is_published_to_employee' => true]);

        $employee = Employee::find($evaluation->employee_id);
        if ($employee?->user_id) {
            Notification::create([
                'user_id' => $employee->user_id,
                'event_type' => 'practical_evaluation_published',
                'title_id' => 'Hasil Evaluasi Praktik Dipublikasikan',
                'title_en' => 'Practical Evaluation Result Published',
                'body_id' => 'Hasil evaluasi praktik Anda telah dipublikasikan oleh evaluator.',
                'body_en' => 'Your practical evaluation result has been published.',
                'reference_type' => 'practical_evaluation',
                'reference_id' => $evaluation->id,
                'channel' => 'in_app',
                'sent_at' => now(),
            ]);
        }

        return response()->json([
            'data' => ['id' => $evaluation->id, 'is_published_to_employee' => true],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** POST /api/v1/practical-evaluations/{id}/schedule-re-evaluation — jadwalkan evaluasi ulang. */
    public function scheduleReEvaluation(Request $request, string $id)
    {
        $request->validate([
            're_evaluation_scheduled_at' => ['required', 'date'],
        ]);

        $evaluation = PracticalEvaluation::find($id);
        if (! $evaluation) {
            return $this->error('PRACTICAL_EVALUATION_NOT_FOUND', __('api.practical_evaluation.not_found'), 404);
        }

        if ($evaluation->submitted_at !== null && $evaluation->overall_result !== 'draft') {
            return $this->error(
                'EVALUATION_IMMUTABLE',
                'Evaluasi yang sudah disubmit bersifat immutable. Buat record koreksi baru (correction_of_id).',
                422
            );
        }

        $evaluation->update([
            'overall_result' => 're_evaluation_scheduled',
            're_evaluation_scheduled_at' => $request->input('re_evaluation_scheduled_at'),
        ]);

        return response()->json([
            'data' => [
                'id' => $evaluation->id,
                'overall_result' => 're_evaluation_scheduled',
                're_evaluation_scheduled_at' => $evaluation->re_evaluation_scheduled_at?->toISOString(),
            ],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    private function applyScope($query, Request $request): void
    {
        $scope = $request->attributes->get('authorized_scope_type', 'personal');
        $departmentIds = $request->attributes->get('authorized_department_ids', []);
        $employeeId = $request->attributes->get('current_employee_id') ?? $request->user()?->employee?->id;

        if ($scope === 'global') {
            return;
        }

        if ($scope === 'department') {
            $query->whereHas('employee', fn ($q) => $q->whereIn('department_id', $departmentIds));

            return;
        }

        if ($scope === 'team') {
            $teamIds = $employeeId
                ? EmployeeManager::where('manager_id', $employeeId)
                    ->whereNull('effective_to')
                    ->pluck('employee_id')
                    ->all()
                : [];

            $query->where(function ($q) use ($teamIds, $employeeId) {
                if ($teamIds !== []) {
                    $q->whereIn('employee_id', $teamIds);
                }
                if ($employeeId) {
                    $q->orWhere('evaluator_employee_id', $employeeId)
                        ->orWhere(fn ($sub) => $sub->where('employee_id', $employeeId)->where('is_published_to_employee', true));
                } elseif ($teamIds === []) {
                    $q->whereRaw('1 = 0');
                }
            });

            return;
        }

        // Personal scope: hanya evaluasi milik sendiri yang sudah dipublikasikan
        $query->where('employee_id', $employeeId ?? '00000000-0000-0000-0000-000000000000')
            ->where('is_published_to_employee', true);
    }

    private function canAccess(Request $request, PracticalEvaluation $evaluation): bool
    {
        $scope = $request->attributes->get('authorized_scope_type', 'personal');
        $departmentIds = $request->attributes->get('authorized_department_ids', []);
        $employeeId = $request->attributes->get('current_employee_id') ?? $request->user()?->employee?->id;

        if ($scope === 'global') {
            return true;
        }

        if ($scope === 'department') {
            return $evaluation->employee && in_array($evaluation->employee->department_id, $departmentIds, true);
        }

        if ($scope === 'team') {
            if ($employeeId && $evaluation->evaluator_employee_id === $employeeId) {
                return true;
            }
            if ($employeeId && $evaluation->employee_id === $employeeId && $evaluation->is_published_to_employee) {
                return true;
            }

            return $employeeId !== null && EmployeeManager::where('manager_id', $employeeId)
                ->where('employee_id', $evaluation->employee_id)
                ->whereNull('effective_to')
                ->exists();
        }

        return $employeeId !== null
            && $evaluation->employee_id === $employeeId
            && (bool) $evaluation->is_published_to_employee;
    }

    private function error(string $code, string $message, int $status)
    {
        return response()->json([
            'error' => ['code' => $code, 'message' => $message, 'details' => (object) []],
        ], $status);
    }
}
