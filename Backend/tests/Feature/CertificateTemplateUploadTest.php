<?php

namespace Tests\Feature;

use App\Models\Certificate;
use App\Models\CertificateTemplate;
use App\Models\Course;
use App\Models\Employee;
use App\Models\User;
use App\Services\Certification\CertificateService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CertificateTemplateUploadTest extends TestCase
{
    use RefreshDatabase;

    public function test_superadmin_can_upload_company_certificate_design_and_embed_in_pdf(): void
    {
        $this->seed();
        Storage::fake('local');

        $admin = User::where('email', 'admin@lms.local')->firstOrFail();
        $this->actingAs($admin);

        // Buat gambar PNG 200x140 sebagai desain sertifikat perusahaan
        $file = UploadedFile::fake()->image('company-cert.png', 200, 140);

        $response = $this->post('/api/v1/certificate-templates', [
            'code' => 'CERT-CORP-2026',
            'name' => 'Template Resmi Perusahaan',
            'validity_months' => 24,
            'is_active' => 1,
            'template_file' => $file,
        ]);

        $response->assertStatus(201);
        $templateId = $response->json('data.id');
        $storageKey = $response->json('data.template_storage_key');

        $this->assertNotEmpty($storageKey);
        Storage::disk('local')->assertExists($storageKey);

        // Terbitkan sertifikat memakai template desain yang baru diunggah
        $employee = Employee::firstOrFail();
        $template = CertificateTemplate::findOrFail($templateId);
        $certificate = app(CertificateService::class)->issue($employee, $template);

        $this->assertNotEmpty($certificate->file_storage_key);
        Storage::disk('local')->assertExists($certificate->file_storage_key);

        $pdfBytes = Storage::disk('local')->get($certificate->file_storage_key);
        $this->assertStringStartsWith('%PDF-1.4', $pdfBytes);
        $this->assertStringContainsString('/Subtype /Image', $pdfBytes);
        $this->assertStringContainsString('/Filter /DCTDecode', $pdfBytes);
        $this->assertStringContainsString('/Im1 Do', $pdfBytes);
    }

    public function test_auto_issue_generates_certificate_synchronously(): void
    {
        $this->seed();
        Storage::fake('local');

        $admin = User::where('email', 'admin@lms.local')->firstOrFail();
        $employee = Employee::firstOrFail();
        $course = Course::firstOrCreate(
            ['code' => 'CRS-CERT-TEST'],
            ['is_mandatory' => true, 'status' => 'published', 'created_by' => $admin->id]
        );

        app(CertificateService::class)->issueIfEligible($employee, $course);

        $cert = Certificate::where('employee_id', $employee->id)
            ->where('course_id', $course->id)
            ->first();

        $this->assertNotNull($cert);
        Storage::disk('local')->assertExists($cert->file_storage_key);
    }
}
