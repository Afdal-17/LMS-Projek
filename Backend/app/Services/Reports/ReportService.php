<?php

namespace App\Services\Reports;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Registry laporan ekspor (certification spec bagian 4).
 * Setiap laporan mengembalikan header + baris, dengan pemisahan metrik
 * course completion / SOP acknowledgement / assessment / practical.
 */
class ReportService
{
    public function __construct(private ScopeFilter $scope)
    {
    }

    public function available(): array
    {
        return [
            'certificate-validity',
            'hris-sync-status',
            'sop-acknowledgement',
            'employee-learning-history',
        ];
    }

    /**
     * @return array{title: string, headers: array<int, string>, rows: array<int, array<int, mixed>>}
     */
    public function build(string $report, Request $request, string $locale = 'id'): array
    {
        abort_unless(in_array($report, $this->available(), true), 404, __('api.not_found'));

        return match ($report) {
            'certificate-validity' => $this->certificateValidity($request, $locale),
            'hris-sync-status' => $this->hrisSyncStatus($locale),
            'sop-acknowledgement' => $this->sopAcknowledgement($request, $locale),
            'employee-learning-history' => $this->employeeLearningHistory($request, $locale),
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

        $query = DB::table('sop_acknowledgements')
            ->join('employees', 'employees.id', '=', 'sop_acknowledgements.employee_id')
            ->join('sop_versions', 'sop_versions.id', '=', 'sop_acknowledgements.sop_version_id')
            ->join('sops', 'sops.id', '=', 'sop_versions.sop_id')
            ->select([
                'sops.sop_code',
                $titleColumn.' as sop_title',
                'sop_versions.version_number',
                'employees.full_name',
                'sop_acknowledgements.acknowledged_at',
            ])
            ->orderByDesc('sop_acknowledgements.acknowledged_at');

        $this->scope->apply($query, $request, 'sop_acknowledgements.employee_id');

        $rows = $query->get()->map(fn ($row) => [
            $row->sop_code,
            $row->sop_title,
            $row->version_number,
            $row->full_name,
            $this->formatDate($row->acknowledged_at),
        ])->all();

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
                DB::raw('COALESCE(NULLIF(ct.title, ""), NULLIF(ct_default.title, ""), courses.code) as course_title'),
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

    private function result(string $report, string $locale, array $rows): array
    {
        $titles = [
            'id' => [
                'certificate-validity' => 'Validitas Sertifikat',
                'hris-sync-status' => 'Status Sinkronisasi HRIS',
                'sop-acknowledgement' => 'Pemenuhan Acknowledgement SOP',
                'employee-learning-history' => 'Riwayat Pembelajaran Karyawan',
            ],
            'en' => [
                'certificate-validity' => 'Certificate Validity',
                'hris-sync-status' => 'HRIS Synchronization Status',
                'sop-acknowledgement' => 'SOP Acknowledgement Compliance',
                'employee-learning-history' => 'Employee Learning History',
            ],
        ];

        $headers = [
            'id' => [
                'certificate-validity' => ['ID Verifikasi', 'Nama Karyawan', 'Departemen', 'Tanggal Terbit', 'Berlaku Sampai', 'Status'],
                'hris-sync-status' => ['Mulai', 'Selesai', 'Pemicu', 'Status', 'Total', 'Berhasil', 'Gagal', 'Dilewati'],
                'sop-acknowledgement' => ['Kode SOP', 'Judul SOP', 'Versi', 'Nama Karyawan', 'Tanggal Acknowledgement'],
                'employee-learning-history' => ['Nama Karyawan', 'Email', 'Kursus', 'Progres (%)', 'Status Penyelesaian', 'Mulai', 'Selesai'],
            ],
            'en' => [
                'certificate-validity' => ['Verification ID', 'Employee Name', 'Department', 'Issued At', 'Valid Until', 'Status'],
                'hris-sync-status' => ['Started', 'Finished', 'Trigger', 'Status', 'Total', 'Succeeded', 'Failed', 'Skipped'],
                'sop-acknowledgement' => ['SOP Code', 'SOP Title', 'Version', 'Employee Name', 'Acknowledged At'],
                'employee-learning-history' => ['Employee Name', 'Email', 'Course', 'Progress (%)', 'Completion Status', 'Started', 'Completed'],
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

        return \Illuminate\Support\Carbon::parse($value)
            ->timezone(config('app.timezone', 'UTC'))
            ->format('Y-m-d H:i');
    }
}
