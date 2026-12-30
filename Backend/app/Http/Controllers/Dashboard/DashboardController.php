<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\Assessment;
use App\Models\AssessmentAttempt;
use App\Models\Certificate;
use App\Models\Course;
use App\Models\CourseProgress;
use App\Models\Department;
use App\Models\Employee;
use App\Models\EmployeeCompetency;
use App\Models\EmployeeManager;
use App\Models\HrisSyncLog;
use App\Models\LearningAssignment;
use App\Models\PracticalEvaluation;
use App\Models\Sop;
use App\Models\SopAcknowledgement;
use App\Models\SopVersion;
use App\Models\User;
use App\Services\Sop\SopWorkflowService;
use App\Support\Localized;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    /**
     * GET /api/v1/dashboard/stats — metrik dashboard sesuai role pengguna,
     * sementara cakupan data (scope) tetap diterapkan pada hitungannya.
     */
    public function stats(Request $request)
    {
        $scope = $request->attributes->get('authorized_scope_type', 'personal');
        $departmentIds = $request->attributes->get('authorized_department_ids', []);
        $employeeId = $request->attributes->get('current_employee_id');

        $locale = $request->attributes->get('locale', 'id');

        $data = match ($this->resolveRoleCode($request)) {
            'superadmin' => $this->globalStats($locale),
            'hr' => $this->hrStats($scope, $departmentIds, $locale),
            'manager' => $this->teamStats($employeeId, $locale),
            default => $this->personalStats($employeeId, $locale),
        };

        return response()->json([
            'data' => $data,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
                'scope' => $scope,
            ],
        ]);
    }

    /**
     * Role pengguna dengan prioritas superadmin > hr > manager > employee.
     */
    private function resolveRoleCode(Request $request): string
    {
        $codes = $request->user()?->roles()->pluck('code')->all() ?? [];

        foreach (['superadmin', 'hr', 'manager', 'employee'] as $code) {
            if (in_array($code, $codes, true)) {
                return $code;
            }
        }

        return 'employee';
    }

    private function globalStats(string $locale): array
    {
        $allEmployeeIds = Employee::pluck('id')->all();

        return [
            'role' => 'superadmin',
            'employees' => count($allEmployeeIds),
            'employees_without_department' => Employee::whereNull('department_id')->count(),
            'inactive_accounts' => User::where('is_active', false)->count(),
            'departments' => Department::where('is_active', true)->count(),
            'courses' => Course::count(),
            'courses_published' => Course::where('status', 'published')->count(),
            'sops_active' => Sop::where('status', 'active')->count(),
            'sop_versions_pending_approval' => SopVersion::where('status', 'pending_approval')->count(),
            'assessments' => Assessment::count(),
            'certificates_active' => Certificate::where('status', 'active')->count(),
            'hris_sync_failed' => HrisSyncLog::where('status', 'failed')->count(),
            'pending_evaluations' => PracticalEvaluation::whereIn('overall_result', ['draft', 'submitted'])->count(),
            'learning_completion_percent' => $this->learningCompletionPercent($allEmployeeIds),
            'sop_compliance_percent' => $this->compliancePercent($allEmployeeIds),
            'competency_coverage_percent' => $this->competencyCoveragePercent($allEmployeeIds),
            'learning_performance' => $this->departmentLearningPerformance(),
            'tasks_requiring_attention' => $this->tasksAttention($allEmployeeIds),
            'recent_activities' => $this->recentActivities($allEmployeeIds, $locale),
        ];
    }

    /**
     * Metrik dashboard HR: seluruh perusahaan bila berskala global,
     * atau hanya departemen yang diizinkan bila berskala department.
     */
    private function hrStats(string $scope, array $departmentIds, string $locale): array
    {
        $employeeIds = $scope === 'global'
            ? Employee::pluck('id')->all()
            : Employee::whereIn('department_id', $departmentIds)->pluck('id')->all();

        return [
            'role' => 'hr',
            'employees' => count($employeeIds),
            'courses' => Course::count(),
            'assignments_active' => LearningAssignment::whereIn('employee_id', $employeeIds)
                ->whereIn('status', ['assigned', 'in_progress', 'overdue'])->count(),
            'assignments_overdue' => LearningAssignment::whereIn('employee_id', $employeeIds)
                ->where('status', 'overdue')->count(),
            'learning_completion_percent' => $this->learningCompletionPercent($employeeIds),
            'certificates_active' => Certificate::whereIn('employee_id', $employeeIds)
                ->where('status', 'active')->count(),
            'sop_compliance_percent' => $this->compliancePercent($employeeIds),
            'pending_evaluations' => PracticalEvaluation::whereIn('employee_id', $employeeIds)
                ->whereIn('overall_result', ['draft', 'submitted'])->count(),
            'learning_performance' => $this->departmentLearningPerformance($scope === 'global' ? null : $departmentIds),
            'tasks_requiring_attention' => $this->tasksAttention($employeeIds),
            'recent_activities' => $this->recentActivities($employeeIds, $locale),
        ];
    }

    private function teamStats(?string $managerEmployeeId, string $locale): array
    {
        $teamIds = $managerEmployeeId
            ? EmployeeManager::where('manager_id', $managerEmployeeId)
                ->whereNull('effective_to')->pluck('employee_id')->all()
            : [];

        $pendingEvalCount = $managerEmployeeId
            ? PracticalEvaluation::where('evaluator_employee_id', $managerEmployeeId)
                ->whereIn('overall_result', ['draft', 'submitted'])->count()
            : 0;

        return [
            'role' => 'manager',
            'team_size' => count($teamIds),
            'team_assignments_pending' => LearningAssignment::whereIn('employee_id', $teamIds)
                ->whereIn('status', ['assigned', 'in_progress', 'overdue'])->count(),
            'team_assignments_completed' => LearningAssignment::whereIn('employee_id', $teamIds)
                ->where('status', 'completed')->count(),
            'learning_completion_percent' => $this->learningCompletionPercent($teamIds),
            'at_risk_count' => LearningAssignment::whereIn('employee_id', $teamIds)
                ->where('status', 'overdue')->distinct('employee_id')->count('employee_id'),
            'pending_evaluations' => $pendingEvalCount,
            'team_sop_compliance_percent' => $this->compliancePercent($teamIds),
            'team_average_score' => $this->averageScore($teamIds),
            'learning_performance' => $this->departmentLearningPerformance(),
            'tasks_requiring_attention' => $this->tasksAttention($teamIds, $pendingEvalCount),
            'recent_activities' => $this->recentActivities($teamIds, $locale),
        ];
    }

    private function personalStats(?string $employeeId, string $locale): array
    {
        if (! $employeeId) {
            return [
                'role' => 'employee',
                'assignments_total' => 0,
                'assignments_completed' => 0,
                'pending_sop_acks' => 0,
                'certificates_active' => 0,
                'assessments_taken' => 0,
                'average_score' => 0,
                'courses_in_progress' => 0,
                'learning_completion_percent' => 0,
                'mandatory_tasks_pending' => 0,
                'upcoming_deadlines' => 0,
                'learning_performance' => [],
                'tasks_requiring_attention' => ['sop_revision_pending' => 0, 'overdue_mandatory_training' => 0, 'practical_evaluation_pending' => 0],
                'recent_activities' => [],
            ];
        }

        $employee = Employee::find($employeeId);
        $ids = [$employeeId];

        return [
            'role' => 'employee',
            'assignments_total' => LearningAssignment::where('employee_id', $employeeId)->count(),
            'assignments_completed' => LearningAssignment::where('employee_id', $employeeId)
                ->where('status', 'completed')->count(),
            'pending_sop_acks' => $employee
                ? app(SopWorkflowService::class)->pendingFor($employee)->count()
                : 0,
            'certificates_active' => Certificate::where('employee_id', $employeeId)
                ->where('status', 'active')->count(),
            'assessments_taken' => AssessmentAttempt::where('employee_id', $employeeId)
                ->whereNotNull('submitted_at')->distinct()->count('assessment_id'),
            'average_score' => $this->averageScore($ids),
            'courses_in_progress' => CourseProgress::where('employee_id', $employeeId)
                ->where('status', 'in_progress')->count(),
            'learning_completion_percent' => $this->learningCompletionPercent($ids),
            'mandatory_tasks_pending' => LearningAssignment::where('employee_id', $employeeId)
                ->where('is_mandatory', true)
                ->whereIn('status', ['assigned', 'in_progress', 'overdue'])->count(),
            'upcoming_deadlines' => LearningAssignment::where('employee_id', $employeeId)
                ->whereIn('status', ['assigned', 'in_progress'])
                ->whereNotNull('due_at')
                ->whereBetween('due_at', [now(), now()->addDays(7)])->count(),
            'learning_performance' => $this->departmentLearningPerformance(),
            'tasks_requiring_attention' => $this->tasksAttention($ids),
            'recent_activities' => $this->recentActivities($ids, $locale),
        ];
    }

    private function learningCompletionPercent(array $employeeIds): int
    {
        if ($employeeIds === []) {
            return 0;
        }
        $total = LearningAssignment::whereIn('employee_id', $employeeIds)->count();
        if ($total === 0) {
            return 0;
        }
        $completed = LearningAssignment::whereIn('employee_id', $employeeIds)->where('status', 'completed')->count();

        return (int) round(($completed / $total) * 100);
    }

    private function competencyCoveragePercent(array $employeeIds): int
    {
        if ($employeeIds === []) {
            return 0;
        }
        $total = EmployeeCompetency::whereIn('employee_id', $employeeIds)->count();
        if ($total === 0) {
            return 0;
        }
        $met = EmployeeCompetency::whereIn('employee_id', $employeeIds)->whereIn('status', ['met', 'exceeded'])->count();

        return (int) round(($met / $total) * 100);
    }

    private function departmentLearningPerformance(?array $departmentIds = null): array
    {
        $query = DB::table('departments')
            ->leftJoin('employees', 'employees.department_id', '=', 'departments.id')
            ->leftJoin('learning_assignments', 'learning_assignments.employee_id', '=', 'employees.id')
            ->where('departments.is_active', true);

        if ($departmentIds !== null) {
            $query->whereIn('departments.id', $departmentIds);
        }

        return $query->selectRaw("
            departments.name as department,
            COUNT(learning_assignments.id) as total,
            SUM(CASE WHEN learning_assignments.status = 'completed' THEN 1 ELSE 0 END) as completed
        ")
            ->groupBy('departments.id', 'departments.name')
            ->orderBy('departments.name')
            ->limit(6)
            ->get()
            ->map(fn ($row) => [
                'department' => $row->department,
                'completion_percent' => (int) $row->total > 0
                    ? (int) round(((int) $row->completed / (int) $row->total) * 100)
                    : 0,
            ])
            ->values()
            ->all();
    }

    private function tasksAttention(array $employeeIds, ?int $overrideEvalCount = null): array
    {
        if ($employeeIds === []) {
            return [
                'sop_revision_pending' => 0,
                'overdue_mandatory_training' => 0,
                'practical_evaluation_pending' => $overrideEvalCount ?? 0,
            ];
        }

        $sopPending = LearningAssignment::whereIn('employee_id', $employeeIds)
            ->where('item_type', 'sop')
            ->whereIn('status', ['assigned', 'in_progress', 'overdue'])
            ->distinct('employee_id')
            ->count('employee_id');

        $overdueMandatory = LearningAssignment::whereIn('employee_id', $employeeIds)
            ->where('is_mandatory', true)
            ->where('status', 'overdue')
            ->distinct('employee_id')
            ->count('employee_id');

        $evalPending = $overrideEvalCount ?? PracticalEvaluation::whereIn('employee_id', $employeeIds)
            ->whereIn('overall_result', ['draft', 'submitted'])
            ->distinct('employee_id')
            ->count('employee_id');

        return [
            'sop_revision_pending' => $sopPending,
            'overdue_mandatory_training' => $overdueMandatory,
            'practical_evaluation_pending' => $evalPending,
        ];
    }

    private function recentActivities(array $employeeIds, string $locale): array
    {
        if ($employeeIds === []) {
            return [];
        }

        $assignments = LearningAssignment::with(['employee:id,full_name', 'learningPath:id,title_id,title_en'])
            ->whereIn('employee_id', $employeeIds)
            ->orderByDesc('updated_at')
            ->limit(6)
            ->get();

        $courseIds = $assignments->where('item_type', 'course')->pluck('item_id')->unique()->values();
        $courses = $courseIds->isEmpty()
            ? collect()
            : Course::with('translations')->whereIn('id', $courseIds)->get()->keyBy('id');

        $sopVerIds = $assignments->where('item_type', 'sop')->pluck('item_id')->unique()->values();
        $sopVersions = $sopVerIds->isEmpty()
            ? collect()
            : SopVersion::with('sop')->whereIn('id', $sopVerIds)->get()->keyBy('id');

        $assessIds = $assignments->where('item_type', 'assessment')->pluck('item_id')->unique()->values();
        $assessments = $assessIds->isEmpty()
            ? collect()
            : Assessment::whereIn('id', $assessIds)->get()->keyBy('id');

        return $assignments->map(function (LearningAssignment $a) use ($courses, $sopVersions, $assessments, $locale) {
            $title = match ($a->item_type) {
                'course' => isset($courses[$a->item_id])
                    ? (Localized::fromTranslations($courses[$a->item_id], 'title', $locale) ?? $courses[$a->item_id]->code)
                    : 'Course',
                'sop' => isset($sopVersions[$a->item_id]) && $sopVersions[$a->item_id]->sop
                    ? ($locale === 'en' ? $sopVersions[$a->item_id]->sop->title_en : $sopVersions[$a->item_id]->sop->title_id)
                    : 'SOP',
                'assessment' => isset($assessments[$a->item_id])
                    ? ($locale === 'en' ? ($assessments[$a->item_id]->title_en ?? $assessments[$a->item_id]->title_id) : $assessments[$a->item_id]->title_id)
                    : 'Assessment',
                default => $a->learningPath
                    ? ($locale === 'en' ? ($a->learningPath->title_en ?? $a->learningPath->title_id) : $a->learningPath->title_id)
                    : 'Learning Path',
            };

            return [
                'id' => $a->id,
                'title' => $title,
                'status' => $a->status,
                'employee_name' => $a->employee?->full_name ?? '—',
                'due_at' => $a->due_at?->toDateString(),
            ];
        })->values()->all();
    }

    /** Persentase acknowledgement SOP terhadap total assignment SOP pada daftar karyawan. */
    private function compliancePercent(array $employeeIds): int
    {
        $total = LearningAssignment::whereIn('employee_id', $employeeIds)
            ->where('item_type', 'sop')->count();

        if ($total === 0) {
            return 0;
        }

        $acknowledged = SopAcknowledgement::whereIn('employee_id', $employeeIds)->count();

        return (int) round(min($acknowledged, $total) / $total * 100);
    }

    private function averageScore(array $employeeIds): float
    {
        $avg = AssessmentAttempt::whereIn('employee_id', $employeeIds)
            ->whereNotNull('score')->avg('score');

        return $avg === null ? 0 : round((float) $avg, 1);
    }
}
