<?php

namespace Tests\Feature;

use App\Models\Certificate;
use App\Models\Employee;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CertificateSelfIssueTest extends TestCase
{
    use RefreshDatabase;

    public function test_hr_cannot_issue_certificate_to_themselves(): void
    {
        $this->seed();
        Storage::fake('local');

        $hr = User::where('email', 'hr.manager@lms.local')->firstOrFail();
        $ownEmployee = $hr->employee()->firstOrFail();
        $certificatesBefore = Certificate::count();

        $response = $this->actingAs($hr)->post('/api/v1/certificates', [
            'employee_id' => $ownEmployee->id,
        ]);

        $response->assertStatus(422);
        $response->assertJsonPath('error.code', 'VALIDATION_ERROR');
        $response->assertJsonPath('error.details.employee_id.0', __('api.certificate.self_issue'));
        $this->assertSame($certificatesBefore, Certificate::count());
    }

    public function test_hr_can_issue_certificate_to_another_employee(): void
    {
        $this->seed();
        Storage::fake('local');

        $hr = User::where('email', 'hr.manager@lms.local')->firstOrFail();
        $target = Employee::where('user_id', '!=', $hr->id)->firstOrFail();

        $response = $this->actingAs($hr)->post('/api/v1/certificates', [
            'employee_id' => $target->id,
        ]);

        $response->assertStatus(201);
        $response->assertJsonPath('data.employee_id', $target->id);
        $this->assertDatabaseHas('certificates', [
            'employee_id' => $target->id,
            'status' => 'active',
        ]);
    }
}
