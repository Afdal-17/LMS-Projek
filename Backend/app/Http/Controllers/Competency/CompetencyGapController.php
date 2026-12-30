<?php

namespace App\Http\Controllers\Competency;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CompetencyGapController extends Controller
{
    /**
     * GET /api/v1/employees/{employee_id}/competency-gap — gap analysis 1 karyawan.
     * GET /api/v1/my/competency-gap — gap analysis diri sendiri.
     */
    public function employeeGap(Request $request, ?string $employee_id = null)
    {
        $employeeId = $employee_id ?? $this->resolveEmployeeId($request);
        if (! $employeeId) {
            return $this->error('EMPLOYEE_NOT_FOUND', __('api.employee.not_found'), 404);
        }

        $employee = Employee::with(['position', 'department'])->find($employeeId);
        if (! $employee) {
            return $this->error('EMPLOYEE_NOT_FOUND', __('api.employee.not_found'), 404);
        }

        if (! $employee->position_id) {
            return $this->error('POSITION_NOT_ASSIGNED', __('api.competency.no_position'), 422);
        }

        $gaps = $this->computeGapsForEmployee($employeeId, $employee->position_id);

        $summary = [
            'total_required' => count($gaps),
            'met' => count(array_filter($gaps, fn ($g) => $g['status'] === 'met')),
            'exceeded' => count(array_filter($gaps, fn ($g) => $g['status'] === 'exceeded')),
            'gap' => count(array_filter($gaps, fn ($g) => $g['status'] === 'gap')),
            'developing' => count(array_filter($gaps, fn ($g) => $g['status'] === 'developing')),
        ];
        $summary['readiness_percent'] = $summary['total_required'] > 0
            ? round((($summary['met'] + $summary['exceeded']) / $summary['total_required']) * 100, 2)
            : 0.0;

        return response()->json([
            'data' => [
                'employee' => [
                    'id' => $employee->id,
                    'full_name' => $employee->full_name,
                    'employee_number' => $employee->employee_number,
                    'position_id' => $employee->position_id,
                    'position_name' => $employee->position?->name,
                    'department_id' => $employee->department_id,
                ],
                'summary' => $summary,
                'competencies' => $gaps,
            ],
            'meta' => [
                'timestamp' => now()->toISOString(),
                'employee_id' => $employeeId,
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }

    /**
     * GET /api/v1/competency-gap/summary — ringkasan gap per departemen/posisi.
     * Query: department_id (opsional), position_id (opsional).
     */
    public function summary(Request $request)
    {
        $validated = $request->validate([
            'department_id' => ['nullable', 'uuid'],
            'position_id' => ['nullable', 'uuid'],
        ]);

        $scope = $request->attributes->get('authorized_scope_type', 'personal');
        $departmentIds = $request->attributes->get('authorized_department_ids', []);
        $currentEmployeeId = $request->attributes->get('current_employee_id') ?? $request->user()?->employee?->id;

        $employeeQuery = Employee::query();
        match ($scope) {
            'global' => null,
            'department' => $employeeQuery->whereIn('department_id', $departmentIds ?: ['00000000-0000-0000-0000-000000000000']),
            'team' => $employeeQuery->whereIn('id', function ($q) use ($currentEmployeeId) {
                $q->select('employee_id')
                    ->from('employee_managers')
                    ->where('manager_id', $currentEmployeeId)
                    ->whereNull('effective_to');
            }),
            default => $employeeQuery->where('id', $currentEmployeeId ?? '00000000-0000-0000-0000-000000000000'),
        };

        if (! empty($validated['department_id'])) {
            $employeeQuery->where('department_id', $validated['department_id']);
        }
        if (! empty($validated['position_id'])) {
            $employeeQuery->where('position_id', $validated['position_id']);
        }

        $employees = $employeeQuery->whereNotNull('position_id')->get(['id', 'full_name', 'position_id', 'department_id']);

        $rows = [];
        $deptAgg = [];

        foreach ($employees as $emp) {
            $gaps = $this->computeGapsForEmployee($emp->id, $emp->position_id);
            $totalRequired = count($gaps);
            if ($totalRequired === 0) {
                continue;
            }
            $met = count(array_filter($gaps, fn ($g) => in_array($g['status'], ['met', 'exceeded'], true)));
            $gapCount = count(array_filter($gaps, fn ($g) => $g['status'] === 'gap'));
            $readiness = round(($met / $totalRequired) * 100, 2);

            $rows[] = [
                'employee_id' => $emp->id,
                'full_name' => $emp->full_name,
                'position_id' => $emp->position_id,
                'department_id' => $emp->department_id,
                'total_required' => $totalRequired,
                'met_or_exceeded' => $met,
                'gap' => $gapCount,
                'readiness_percent' => $readiness,
            ];

            $deptId = $emp->department_id ?? '__none__';
            $deptAgg[$deptId] = $deptAgg[$deptId] ?? ['employees' => 0, 'sum_readiness' => 0, 'total_gap' => 0];
            $deptAgg[$deptId]['employees']++;
            $deptAgg[$deptId]['sum_readiness'] += $readiness;
            $deptAgg[$deptId]['total_gap'] += $gapCount;
        }

        $departmentSummary = [];
        foreach ($deptAgg as $deptId => $agg) {
            $departmentSummary[] = [
                'department_id' => $deptId === '__none__' ? null : $deptId,
                'employees' => $agg['employees'],
                'avg_readiness_percent' => $agg['employees'] > 0 ? round($agg['sum_readiness'] / $agg['employees'], 2) : 0.0,
                'total_gap' => $agg['total_gap'],
            ];
        }

        usort($rows, fn ($a, $b) => $a['readiness_percent'] <=> $b['readiness_percent']);

        return response()->json([
            'data' => [
                'employees' => $rows,
                'departments' => $departmentSummary,
            ],
            'meta' => [
                'timestamp' => now()->toISOString(),
                'filters' => [
                    'department_id' => $validated['department_id'] ?? null,
                    'position_id' => $validated['position_id'] ?? null,
                ],
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }

    /**
     * Hitung gap per kompetensi untuk seorang karyawan terhadap syarat posisinya.
     */
    private function computeGapsForEmployee(string $employeeId, string $positionId): array
    {
        $requirements = DB::table('position_competencies as pc')
            ->join('competencies as c', 'c.id', '=', 'pc.competency_id')
            ->join('competency_levels as rl', 'rl.id', '=', 'pc.required_level_id')
            ->leftJoin('employee_competencies as ec', function ($join) use ($employeeId) {
                $join->on('ec.competency_id', '=', 'pc.competency_id')
                    ->where('ec.employee_id', '=', $employeeId);
            })
            ->leftJoin('competency_levels as al', 'al.id', '=', 'ec.achieved_level_id')
            ->where('pc.position_id', $positionId)
            ->select([
                'c.id as competency_id',
                'c.code as competency_code',
                'c.name_id as competency_name_id',
                'c.name_en as competency_name_en',
                'pc.required_level_id',
                'rl.level_number as required_level_number',
                'rl.label_id as required_level_label_id',
                'rl.label_en as required_level_label_en',
                'ec.achieved_level_id',
                'al.level_number as achieved_level_number',
                'al.label_id as achieved_level_label_id',
                'al.label_en as achieved_level_label_en',
            ])
            ->get();

        return $requirements->map(function ($r) {
            $required = (int) $r->required_level_number;
            $achieved = $r->achieved_level_number !== null ? (int) $r->achieved_level_number : null;

            if ($achieved === null) {
                $status = 'gap';
                $gap = $required;
            } elseif ($achieved < $required) {
                $status = 'gap';
                $gap = $required - $achieved;
            } elseif ($achieved === $required) {
                $status = 'met';
                $gap = 0;
            } else {
                $status = 'exceeded';
                $gap = 0;
            }

            return [
                'competency_id' => $r->competency_id,
                'competency_code' => $r->competency_code,
                'competency_name_id' => $r->competency_name_id,
                'competency_name_en' => $r->competency_name_en,
                'required_level_id' => $r->required_level_id,
                'required_level_number' => $required,
                'required_level_label_id' => $r->required_level_label_id,
                'achieved_level_id' => $r->achieved_level_id,
                'achieved_level_number' => $achieved,
                'achieved_level_label_id' => $r->achieved_level_label_id,
                'status' => $status,
                'gap' => $gap,
            ];
        })->all();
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
