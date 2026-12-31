<?php

namespace App\Services\Reports;

use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Registry laporan ekspor (certification spec bagian 4).
 * Setiap laporan mengembalikan header + baris, dengan pemisahan metrik
 * course completion / SOP acknowledgement / assessment / practical.
 */
class ReportService
{
    public function __construct(private ScopeFilter $scope) {}

    public function available(): array
    {
        return [
            'company-learning-overview',
            'employee-learning-history',
            'department-learning-completion',
            'sop-acknowledgement',
            'assessment-results',
            'practical-evaluation-results',
            'competency-gap-analysis',
            'certificate-validity',
            'overdue-mandatory-learning',
            'hris-sync-status',
        ];
    }

    /**
     * @return array{title: string, headers: array<int, string>, rows: array<int, array<int, mixed>>}
     */
    public function build(string $report, Request $request, string $locale = 'id'): array
    {
        abort_unless(in_array($report, $this->available(), true), 404, __('api.not_found'));

        return match ($report) {
            'company-learning-overview' => $this->companyLearningOverview($request, $locale),
            'employee-learning-history' => $this->employeeLearningHistory($request, $locale),
            'department-learning-completion' => $this->departmentLearningCompletion($request, $locale),
            'sop-acknowledgement' => $this->sopAcknowledgement($request, $locale),
            'assessment-results' => $this->assessmentResults($request, $locale),
            'practical-evaluation-results' => $this->practicalEvaluationResults($request, $locale),
            'competency-gap-analysis' => $this->competencyGapAnalysis($request, $locale),
            'certificate-validity' => $this->certificateValidity($request, $locale),
            'overdue-mandatory-learning' => $this->overdueMandatoryLearning($request, $locale),
            'hris-sync-status' => $this->hrisSyncStatus($locale),
        };
    }

    private function certificateValidity(Request $request, string $locale): array
    {
        $query = DB::table('certificates')
            ->join('employees', 'employees.id', '=', 'certificates.employee_id')
            ->leftJoin('departments', 'departments.id', '=', 'employees.department_id')
            ->select([
                'certificates.verification_id',
                'employees.full_name',
                'departments.name as department',
                'certificates.issued_at',
                'certificates.expires_at',
                'certificates.status',
            ])
            ->orderByDesc('certificates.issued_at');

        $this->scope->apply($query, $request, 'certificates.employee_id');

        $rows = $query->get()->map(fn ($row) => [
            $row->verification_id,
            $row->full_name,
            $row->department,
            $this->formatDate($row->issued_at),
            $this->formatDate($row->expires_at),
            $row->status,
        ])->all();

        return $this->result('certificate-validity', $locale, $rows);
    }

    private function hrisSyncStatus(string $locale): array
    {
        $rows = DB::table('hris_sync_logs')
            ->orderByDesc('started_at')
            ->limit(500)
            ->get()
            ->map(fn ($log) => [
                $log->started_at ? $this->formatDate($log->started_at) : null,
                $log->finished_at ? $this->formatDate($log->finished_at) : null,
                $log->trigger_type,
                $log->status,
                (int) $log->total_records,
                (int) $log->succeeded_records,
                (int) $log->failed_records,
                (int) $log->skipped_records,
            ])->all();

        return $this->result('hris-sync-status', $locale, $rows);
    }

    private function sopAcknowledgement(Request $request, string $locale): array
    {
        $titleColumn = $locale === 'en' ? 'sops.title_en' : 'sops.title_id';

        $query = DB::table('learning_assignments')
            ->join('employees', 'employees.id', '=', 'learning_assignments.employee_id')
            ->join('sop_versions', 'sop_versions.id', '=', 'learning_assignments.item_id')
            ->join('sops', 'sops.id', '=', 'sop_versions.sop_id')
            ->leftJoin('sop_acknowledgements', function ($join) {
                $join->on('sop_acknowledgements.sop_version_id', '=', 'sop_versions.id')
                    ->on('sop_acknowledgements.employee_id', '=', 'learning_assignments.employee_id');
            })
            ->where('learning_assignments.item_type', 'sop')
            ->select([
                'sops.sop_code',
                $titleColumn.' as sop_title',
                'sop_versions.version_number',
                'employees.full_name',
                'learning_assignments.status as assignment_status',
                'learning_assignments.due_at',
                'sop_acknowledgements.acknowledged_at',
            ])
            ->orderBy('learning_assignments.due_at');

        $this->scope->apply($query, $request, 'learning_assignments.employee_id');

        $statusLabels = $locale === 'en'
            ? ['confirmed' => 'Confirmed', 'overdue' => 'Overdue', 'pending' => 'Not Confirmed']
            : ['confirmed' => 'Terkonfirmasi', 'overdue' => 'Terlambat', 'pending' => 'Belum Dikonfirmasi'];

        $rows = $query->get()->map(function ($row) use ($statusLabels) {
            $isAck = $row->acknowledged_at !== null || $row->assignment_status === 'completed';
            $isOverdue = ! $isAck && $row->due_at !== null && Carbon::parse($row->due_at)->isPast();
            $status = $isAck ? $statusLabels['confirmed'] : ($isOverdue ? $statusLabels['overdue'] : $statusLabels['pending']);

            return [
                $row->sop_code,
                $row->sop_title,
                $row->version_number,
                $row->full_name,
                $status,
                $this->formatDate($row->due_at),
                $this->formatDate($row->acknowledged_at),
            ];
        })->all();

        return $this->result('sop-acknowledgement', $locale, $rows);
    }

    private function employeeLearningHistory(Request $request, string $locale): array
    {
        $query = DB::table('course_progress')
            ->join('employees', 'employees.id', '=', 'course_progress.employee_id')
            ->join('courses', 'courses.id', '=', 'course_progress.course_id')
            ->leftJoin('course_translations as ct', function ($join) use ($locale) {
                $join->on('ct.course_id', '=', 'courses.id')
                    ->where('ct.language_code', '=', $locale);
            })
            ->leftJoin('course_translations as ct_default', function ($join) {
                $join->on('ct_default.course_id', '=', 'courses.id')
                    ->where('ct_default.language_code', '=', 'id');
            })
            ->select([
                'employees.full_name',
                'employees.work_email',
                DB::raw("COALESCE(NULLIF(ct.title, ''), NULLIF(ct_default.title, ''), courses.code) as course_title"),
                'course_progress.progress_percentage',
                'course_progress.status',
                'course_progress.started_at',
                'course_progress.completed_at',
            ])
            ->orderByDesc('course_progress.updated_at');

        $this->scope->apply($query, $request, 'course_progress.employee_id');

        $rows = $query->get()->map(fn ($row) => [
            $row->full_name,
            $row->work_email,
            $row->course_title,
            (float) $row->progress_percentage,
            $row->status,
            $this->formatDate($row->started_at),
            $this->formatDate($row->completed_at),
        ])->all();

        return $this->result('employee-learning-history', $locale, $rows);
    }

    private function companyLearningOverview(Request $request, string $locale): array
    {
        $query = DB::table('learning_assignments')
            ->join('employees', 'employees.id', '=', 'learning_assignments.employee_id')
            ->leftJoin('departments', 'departments.id', '=', 'employees.department_id');

        $this->scope->apply($query, $request, 'learning_assignments.employee_id');

        $stats = $query->selectRaw("
            COALESCE(departments.name, '-') as department_name,
            COUNT(DISTINCT employees.id) as active_employees,
            COUNT(learning_assignments.id) as total_assignments,
            SUM(CASE WHEN learning_assignments.status = 'completed' THEN 1 ELSE 0 END) as completed_count,
            SUM(CASE WHEN learning_assignments.status = 'overdue' THEN 1 ELSE 0 END) as overdue_count
        ")
            ->groupBy('departments.name')
            ->orderBy('departments.name')
            ->get();

        $rows = $stats->map(function ($row) {
            $total = (int) $row->total_assignments;
            $completed = (int) $row->completed_count;
            $rate = $total > 0 ? round(($completed / $total) * 100, 1) : 0.0;

            return [
                $row->department_name,
                (int) $row->active_employees,
                $total,
                $completed,
                (int) $row->overdue_count,
                $rate,
            ];
        })->all();

        return $this->result('company-learning-overview', $locale, $rows);
    }

    private function departmentLearningCompletion(Request $request, string $locale): array
    {
        $query = DB::table('departments')
            ->leftJoin('employees', 'employees.department_id', '=', 'departments.id')
            ->leftJoin('learning_assignments', 'learning_assignments.employee_id', '=', 'employees.id');

        $scope = $request->attributes->get('authorized_scope_type', 'personal');
        $departmentIds = $request->attributes->get('authorized_department_ids', []);
        $employeeId = $request->attributes->get('current_employee_id');

        if ($scope === 'department') {
            $query->whereIn('departments.id', $departmentIds);
        } elseif ($scope === 'team' || $scope === 'personal') {
            $query->where('employees.id', $employeeId);
        }

        $rows = $query->selectRaw("
            departments.code as department_code,
            departments.name as department_name,
            COUNT(learning_assignments.id) as total_assignments,
            SUM(CASE WHEN learning_assignments.status = 'completed' THEN 1 ELSE 0 END) as completed_count,
            SUM(CASE WHEN learning_assignments.status = 'overdue' THEN 1 ELSE 0 END) as overdue_count
        ")
            ->groupBy('departments.id', 'departments.code', 'departments.name')
            ->orderBy('departments.name')
            ->get()
            ->map(function ($row) {
                $total = (int) $row->total_assignments;
                $completed = (int) $row->completed_count;
                $rate = $total > 0 ? round(($completed / $total) * 100, 1) : 0.0;

                return [
                    $row->department_code,
                    $row->department_name,
                    $total,
                    $completed,
                    (int) $row->overdue_count,
                    $rate,
                ];
            })->all();

        return $this->result('department-learning-completion', $locale, $rows);
    }

    private function assessmentResults(Request $request, string $locale): array
    {
        $titleCol = $locale === 'en' ? 'assessments.title_en' : 'assessments.title_id';

        $query = DB::table('assessment_attempts')
            ->join('employees', 'employees.id', '=', 'assessment_attempts.employee_id')
            ->join('assessments', 'assessments.id', '=', 'assessment_attempts.assessment_id')
            ->select([
                'employees.full_name',
                'assessments.code as assessment_code',
                $titleCol.' as assessment_title',
                'assessment_attempts.attempt_number',
                'assessment_attempts.score',
                'assessment_attempts.passing_grade_snapshot',
                'assessment_attempts.status',
                'assessment_attempts.submitted_at',
            ])
            ->orderByDesc('assessment_attempts.submitted_at');

        $this->scope->apply($query, $request, 'assessment_attempts.employee_id');

        $rows = $query->get()->map(fn ($row) => [
            $row->full_name,
            $row->assessment_code,
            $row->assessment_title,
            (int) $row->attempt_number,
            (float) $row->score,
            (float) $row->passing_grade_snapshot,
            $row->status,
            $this->formatDate($row->submitted_at),
        ])->all();

        return $this->result('assessment-results', $locale, $rows);
    }

    private function practicalEvaluationResults(Request $request, string $locale): array
    {
        $rubricCol = $locale === 'en' ? 'evaluation_rubrics.title_en' : 'evaluation_rubrics.title_id';

        $query = DB::table('practical_evaluations')
            ->join('employees as emp', 'emp.id', '=', 'practical_evaluations.employee_id')
            ->join('employees as eval', 'eval.id', '=', 'practical_evaluations.evaluator_employee_id')
            ->join('evaluation_rubrics', 'evaluation_rubrics.id', '=', 'practical_evaluations.rubric_id')
            ->select([
                'emp.full_name as employee_name',
                'eval.full_name as evaluator_name',
                $rubricCol.' as rubric_title',
                'practical_evaluations.overall_result',
                'practical_evaluations.is_published_to_employee',
                'practical_evaluations.submitted_at',
            ])
            ->orderByDesc('practical_evaluations.submitted_at');

        $this->scope->apply($query, $request, 'practical_evaluations.employee_id');

        $rows = $query->get()->map(fn ($row) => [
            $row->employee_name,
            $row->evaluator_name,
            $row->rubric_title,
            $row->overall_result,
            $row->is_published_to_employee ? 'Yes' : 'No',
            $this->formatDate($row->submitted_at),
        ])->all();

        return $this->result('practical-evaluation-results', $locale, $rows);
    }

    private function competencyGapAnalysis(Request $request, string $locale): array
    {
        $compCol = $locale === 'en' ? 'competencies.name_en' : 'competencies.name_id';

        $query = DB::table('employees')
            ->join('positions', 'positions.id', '=', 'employees.position_id')
            ->join('position_competencies', 'position_competencies.position_id', '=', 'positions.id')
            ->join('competencies', 'competencies.id', '=', 'position_competencies.competency_id')
            ->join('competency_levels as req_lvl', 'req_lvl.id', '=', 'position_competencies.required_level_id')
            ->leftJoin('employee_competencies', function ($join) {
                $join->on('employee_competencies.employee_id', '=', 'employees.id')
                    ->on('employee_competencies.competency_id', '=', 'competencies.id');
            })
            ->leftJoin('competency_levels as ach_lvl', 'ach_lvl.id', '=', 'employee_competencies.achieved_level_id')
            ->select([
                'employees.full_name',
                'positions.name as position_name',
                $compCol.' as competency_name',
                'req_lvl.level_number as required_level',
                DB::raw('COALESCE(ach_lvl.level_number, 0) as achieved_level'),
            ])
            ->orderBy('employees.full_name');

        $this->scope->apply($query, $request, 'employees.id');

        $rows = $query->get()->map(function ($row) {
            $req = (int) $row->required_level;
            $ach = (int) $row->achieved_level;

            return [
                $row->full_name,
                $row->position_name,
                $row->competency_name,
                $req,
                $ach,
                max(0, $req - $ach),
            ];
        })->all();

        return $this->result('competency-gap-analysis', $locale, $rows);
    }

    private function overdueMandatoryLearning(Request $request, string $locale): array
    {
        $query = DB::table('learning_assignments')
            ->join('employees', 'employees.id', '=', 'learning_assignments.employee_id')
            ->leftJoin('departments', 'departments.id', '=', 'employees.department_id')
            ->where('learning_assignments.is_mandatory', true)
            ->where(function ($q) {
                $q->where('learning_assignments.status', 'overdue')
                    ->orWhere(function ($sub) {
                        $sub->whereIn('learning_assignments.status', ['assigned', 'in_progress'])
                            ->whereNotNull('learning_assignments.due_at')
                            ->where('learning_assignments.due_at', '<', now());
                    });
            })
            ->select([
                'employees.full_name',
                'departments.name as department_name',
                'learning_assignments.item_type',
                'learning_assignments.item_id',
                'learning_assignments.due_at',
                'learning_assignments.status',
            ])
            ->orderBy('learning_assignments.due_at');

        $this->scope->apply($query, $request, 'learning_assignments.employee_id');

        $rows = $query->get()->map(fn ($row) => [
            $row->full_name,
            $row->department_name ?? '-',
            $row->item_type,
            $row->item_id,
            $this->formatDate($row->due_at),
            $row->status,
        ])->all();

        return $this->result('overdue-mandatory-learning', $locale, $rows);
    }

    private function result(string $report, string $locale, array $rows): array
    {
        $titles = [
            'id' => [
                'company-learning-overview' => 'Ringkasan Pembelajaran Perusahaan',
                'employee-learning-history' => 'Riwayat Pembelajaran Karyawan',
                'department-learning-completion' => 'Penyelesaian Pembelajaran Departemen',
                'sop-acknowledgement' => 'Pemenuhan Acknowledgement SOP',
                'assessment-results' => 'Hasil dan Percobaan Asesmen',
                'practical-evaluation-results' => 'Hasil Evaluasi Praktik',
                'competency-gap-analysis' => 'Analisis Kesenjangan Kompetensi',
                'certificate-validity' => 'Validitas Sertifikat',
                'overdue-mandatory-learning' => 'Pembelajaran Wajib Terlambat',
                'hris-sync-status' => 'Status Sinkronisasi HRIS',
            ],
            'en' => [
                'company-learning-overview' => 'Company Learning Overview',
                'employee-learning-history' => 'Employee Learning History',
                'department-learning-completion' => 'Department Learning Completion',
                'sop-acknowledgement' => 'SOP Acknowledgement Compliance',
                'assessment-results' => 'Assessment Results and Attempts',
                'practical-evaluation-results' => 'Practical Evaluation Results',
                'competency-gap-analysis' => 'Competency Gap Analysis',
                'certificate-validity' => 'Certificate Validity',
                'overdue-mandatory-learning' => 'Overdue Mandatory Learning',
                'hris-sync-status' => 'HRIS Synchronization Status',
            ],
        ];

        $headers = [
            'id' => [
                'company-learning-overview' => ['Departemen', 'Karyawan Aktif', 'Total Penugasan', 'Selesai', 'Terlambat', 'Tingkat Penyelesaian (%)'],
                'employee-learning-history' => ['Nama Karyawan', 'Email', 'Kursus', 'Progres (%)', 'Status Penyelesaian', 'Mulai', 'Selesai'],
                'department-learning-completion' => ['Kode Departemen', 'Departemen', 'Total Penugasan', 'Selesai', 'Terlambat', 'Tingkat Penyelesaian (%)'],
                'sop-acknowledgement' => ['Kode SOP', 'Judul SOP', 'Versi', 'Nama Karyawan', 'Status', 'Tenggat', 'Tanggal Acknowledgement'],
                'assessment-results' => ['Nama Karyawan', 'Kode Asesmen', 'Judul Asesmen', 'Percobaan Ke-', 'Skor', 'Nilai Lulus', 'Status', 'Waktu Submit'],
                'practical-evaluation-results' => ['Nama Karyawan', 'Evaluator', 'Rubrik', 'Hasil Akhir', 'Dipublikasikan', 'Waktu Submit'],
                'competency-gap-analysis' => ['Nama Karyawan', 'Jabatan', 'Kompetensi', 'Level Wajib', 'Level Tercapai', 'Gap'],
                'certificate-validity' => ['ID Verifikasi', 'Nama Karyawan', 'Departemen', 'Tanggal Terbit', 'Berlaku Sampai', 'Status'],
                'overdue-mandatory-learning' => ['Nama Karyawan', 'Departemen', 'Tipe Item', 'ID Item', 'Tenggat', 'Status'],
                'hris-sync-status' => ['Mulai', 'Selesai', 'Pemicu', 'Status', 'Total', 'Berhasil', 'Gagal', 'Dilewati'],
            ],
            'en' => [
                'company-learning-overview' => ['Department', 'Active Employees', 'Total Assignments', 'Completed', 'Overdue', 'Completion Rate (%)'],
                'employee-learning-history' => ['Employee Name', 'Email', 'Course', 'Progress (%)', 'Completion Status', 'Started', 'Completed'],
                'department-learning-completion' => ['Department Code', 'Department', 'Total Assignments', 'Completed', 'Overdue', 'Completion Rate (%)'],
                'sop-acknowledgement' => ['SOP Code', 'SOP Title', 'Version', 'Employee Name', 'Status', 'Due Date', 'Acknowledged At'],
                'assessment-results' => ['Employee Name', 'Assessment Code', 'Assessment Title', 'Attempt #', 'Score', 'Passing Grade', 'Status', 'Submitted At'],
                'practical-evaluation-results' => ['Employee Name', 'Evaluator', 'Rubric', 'Overall Result', 'Published', 'Submitted At'],
                'competency-gap-analysis' => ['Employee Name', 'Position', 'Competency', 'Required Level', 'Achieved Level', 'Gap'],
                'certificate-validity' => ['Verification ID', 'Employee Name', 'Department', 'Issued At', 'Valid Until', 'Status'],
                'overdue-mandatory-learning' => ['Employee Name', 'Department', 'Item Type', 'Item ID', 'Due Date', 'Status'],
                'hris-sync-status' => ['Started', 'Finished', 'Trigger', 'Status', 'Total', 'Succeeded', 'Failed', 'Skipped'],
            ],
        ];

        return [
            'title' => $titles[$locale][$report] ?? Str::headline($report),
            'headers' => $headers[$locale][$report] ?? [],
            'rows' => $rows,
        ];
    }

    private function formatDate(mixed $value): ?string
    {
        if (! $value) {
            return null;
        }

        return Carbon::parse($value)
            ->timezone(config('app.timezone', 'UTC'))
            ->format('Y-m-d H:i');
    }
}
