<?php

namespace App\Http\Controllers\Competency;

use App\Http\Controllers\Controller;
use App\Models\Competency;
use App\Models\CompetencyHistory;
use App\Models\CompetencyLevel;
use App\Models\Employee;
use App\Models\EmployeeCompetency;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class EmployeeCompetencyController extends Controller
{
    /**
     * GET /api/v1/employees/{employee_id}/competencies — kompetensi karyawan.
     * GET /api/v1/my/competencies — kompetensi diri sendiri.
     */
    public function index(Request $request, ?string $employee_id = null)
    {
        $employeeId = $employee_id ?? $this->resolveEmployeeId($request);
        if (! $employeeId) {
            return $this->error('EMPLOYEE_NOT_FOUND', __('api.employee.not_found'), 404);
        }

        $records = EmployeeCompetency::where('employee_id', $employeeId)
            ->with(['competency', 'achievedLevel'])
            ->get();

        return response()->json([
            'data' => $records->map(fn (EmployeeCompetency $ec) => [
                'id' => $ec->id,
                'employee_id' => $ec->employee_id,
                'competency_id' => $ec->competency_id,
                'competency_code' => $ec->competency?->code,
                'competency_name_id' => $ec->competency?->name_id,
                'competency_name_en' => $ec->competency?->name_en,
                'achieved_level_id' => $ec->achieved_level_id,
                'achieved_level_number' => $ec->achievedLevel?->level_number,
                'status' => $ec->status,
                'evaluated_at' => $ec->evaluated_at?->toISOString(),
            ])->values(),
            'meta' => ['timestamp' => now()->toISOString(), 'employee_id' => $employeeId, 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /**
     * PUT /api/v1/employees/{employee_id}/competencies/{competency_id} — catat capaian kompetensi.
     * Mencatat riwayat ke competency_history bila level berubah.
     */
    public function upsert(Request $request, string $employee_id, string $competency_id)
    {
        $employee = Employee::find($employee_id);
        if (! $employee) {
            return $this->error('EMPLOYEE_NOT_FOUND', __('api.employee.not_found'), 404);
        }
        $competency = Competency::find($competency_id);
        if (! $competency) {
            return $this->error('COMPETENCY_NOT_FOUND', __('api.competency.not_found'), 404);
        }

        $validated = $request->validate([
            'achieved_level_id' => ['required', 'uuid', 'exists:competency_levels,id'],
            'status' => ['sometimes', 'in:gap,developing,met,exceeded'],
            'knowledge_evidence_id' => ['sometimes', 'nullable', 'uuid'],
            'practical_evidence_id' => ['sometimes', 'nullable', 'uuid'],
            'source_type' => ['sometimes', 'string', 'max:50'],
            'source_id' => ['sometimes', 'nullable', 'uuid'],
        ]);

        return DB::transaction(function () use ($validated, $employee, $competency, $request) {
            $existing = EmployeeCompetency::where('employee_id', $employee->id)
                ->where('competency_id', $competency->id)
                ->first();

            $previousLevelId = $existing?->achieved_level_id;

            $status = $validated['status'] ?? $this->computeStatus($competency->id, $validated['achieved_level_id'], $employee->position_id);

            $record = EmployeeCompetency::updateOrCreate(
                ['employee_id' => $employee->id, 'competency_id' => $competency->id],
                [
                    'id' => $existing?->id ?? (string) Str::uuid(),
                    'achieved_level_id' => $validated['achieved_level_id'],
                    'knowledge_evidence_id' => $validated['knowledge_evidence_id'] ?? $existing?->knowledge_evidence_id,
                    'practical_evidence_id' => $validated['practical_evidence_id'] ?? $existing?->practical_evidence_id,
                    'status' => $status,
                    'evaluated_at' => now(),
                ]
            );

            // Catat riwayat bila level berubah (atau pencatatan pertama)
            if ($previousLevelId !== $validated['achieved_level_id']) {
                CompetencyHistory::create([
                    'id' => (string) Str::uuid(),
                    'employee_id' => $employee->id,
                    'competency_id' => $competency->id,
                    'previous_level_id' => $previousLevelId,
                    'new_level_id' => $validated['achieved_level_id'],
                    'source_type' => $validated['source_type'] ?? 'manual',
                    'source_id' => $validated['source_id'] ?? null,
                    'recorded_at' => now(),
                ]);
            }

            app(\App\Services\Audit\AuditLogger::class)->record(
                'employee_competency', 'employee_competency_recorded', 'employee_competency', $record->id,
                ['achieved_level_id' => $previousLevelId], ['achieved_level_id' => $validated['achieved_level_id']]
            );

            return response()->json([
                'data' => $record->fresh(['competency', 'achievedLevel']),
                'meta' => [
                    'timestamp' => now()->toISOString(),
                    'employee_id' => $employee->id,
                    'status' => $status,
                    'locale' => $request->attributes->get('locale', 'id'),
                ],
            ]);
        });
    }

    /** GET /api/v1/employees/{employee_id}/competencies/{competency_id}/history — riwayat kompetensi. */
    public function history(Request $request, string $employee_id, string $competency_id)
    {
        $history = CompetencyHistory::where('employee_id', $employee_id)
            ->where('competency_id', $competency_id)
            ->with(['previousLevel', 'newLevel'])
            ->orderBy('recorded_at', 'desc')
            ->get();

        return response()->json([
            'data' => $history->map(fn (CompetencyHistory $h) => [
                'id' => $h->id,
                'previous_level_id' => $h->previous_level_id,
                'previous_level_number' => $h->previousLevel?->level_number,
                'new_level_id' => $h->new_level_id,
                'new_level_number' => $h->newLevel?->level_number,
                'source_type' => $h->source_type,
                'source_id' => $h->source_id,
                'recorded_at' => $h->recorded_at?->toISOString(),
            ])->values(),
            'meta' => ['timestamp' => now()->toISOString(), 'employee_id' => $employee_id, 'competency_id' => $competency_id],
        ]);
    }

    /** Hitung status gap terhadap syarat posisi. */
    private function computeStatus(string $competencyId, string $achievedLevelId, ?string $positionId): string
    {
        if (! $positionId) {
            return 'developing';
        }

        $required = DB::table('position_competencies')
            ->join('competency_levels', 'competency_levels.id', '=', 'position_competencies.required_level_id')
            ->where('position_competencies.position_id', $positionId)
            ->where('position_competencies.competency_id', $competencyId)
            ->value('competency_levels.level_number');

        $achieved = CompetencyLevel::where('id', $achievedLevelId)->value('level_number');

        if ($required === null || $achieved === null) {
            return 'developing';
        }

        if ($achieved < $required) {
            return 'gap';
        }
        if ($achieved === $required) {
            return 'met';
        }

        return 'exceeded';
    }

    private function resolveEmployeeId(Request $request): ?string
    {
        $employeeId = $request->attributes->get('current_employee_id');
        if ($employeeId) {
            return $employeeId;
        }

        return Employee::where('user_id', $request->user()->id)->value('id');
    }

    private function error(string $code, string $message, int $status)
    {
        return response()->json([
            'error' => ['code' => $code, 'message' => $message, 'details' => (object) []],
        ], $status);
    }
}
