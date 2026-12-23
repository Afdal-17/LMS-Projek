<?php

namespace App\Services\Certification;

use App\Models\Certificate;
use App\Models\CertificateTemplate;
use App\Models\Course;
use App\Models\Employee;
use App\Models\LearningPath;
use App\Services\Audit\AuditLogger;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class CertificateService
{
    public function __construct(
        private CertificatePdfGenerator $pdf,
        private AuditLogger $audit,
    ) {
    }

    /**
     * Terbitkan sertifikat: verification_id unik, masa berlaku dari template,
     * berkas PDF disimpan pada private storage dan hanya diakses via URL sementara.
     */
    public function issue(
        Employee $employee,
        CertificateTemplate $template,
        ?Course $course = null,
        ?LearningPath $learningPath = null,
    ): Certificate {
        $verificationId = 'CERT-'.now()->format('Ymd').'-'.Str::upper(Str::random(8));
        $issuedAt = now();
        $expiresAt = $template->validity_months
            ? $issuedAt->copy()->addMonths($template->validity_months)
            : null;

        $certificate = Certificate::create([
            'verification_id' => $verificationId,
            'employee_id' => $employee->id,
            'template_id' => $template->id,
            'learning_path_id' => $learningPath?->id,
            'course_id' => $course?->id,
            'issued_at' => $issuedAt,
            'expires_at' => $expiresAt,
            'status' => 'active',
        ]);

        $title = $course
            ? (\App\Support\Localized::fromTranslations($course, 'title') ?? $course->code)
            : ($learningPath?->code ?? 'Learning Path');

        $pdf = $this->pdf->render([
            'CERTIFICATE OF COMPLETION',
            $employee->full_name,
            $title,
            'Verification ID: '.$verificationId,
            'Issued: '.$issuedAt->format('d F Y'),
            $expiresAt ? 'Valid until: '.$expiresAt->format('d F Y') : 'No expiry date',
        ]);

        $key = 'certificates/'.$employee->id.'/'.$verificationId.'.pdf';
        Storage::disk('local')->put($key, $pdf);
        $certificate->update(['file_storage_key' => $key]);

        $this->audit->record(
            eventCategory: 'certification',
            action: 'certificate_issued',
            entityType: 'certificate',
            entityId: $certificate->id,
            newValues: [
                'verification_id' => $verificationId,
                'employee_id' => $employee->id,
                'course_id' => $course?->id,
                'learning_path_id' => $learningPath?->id,
                'expires_at' => $expiresAt?->toISOString(),
            ],
        );

        return $certificate->fresh();
    }

    public function revoke(Certificate $certificate, string $reason): Certificate
    {
        $oldStatus = $certificate->status;

        $certificate->update([
            'status' => 'revoked',
            'revoked_reason' => $reason,
            'revoked_at' => now(),
        ]);

        $this->audit->record(
            eventCategory: 'certification',
            action: 'certificate_revoked',
            entityType: 'certificate',
            entityId: $certificate->id,
            oldValues: ['status' => $oldStatus],
            newValues: ['status' => 'revoked', 'revoked_reason' => $reason],
        );

        return $certificate;
    }
}
