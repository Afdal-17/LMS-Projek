<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SystemManagementTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsSuperadmin(): User
    {
        $this->seed();

        $user = User::where('email', 'admin@lms.local')->firstOrFail();
        $this->actingAs($user);

        return $user;
    }

    public function test_list_users_with_roles(): void
    {
        $this->actingAsSuperadmin();

        $this->getJson('/api/v1/users')
            ->assertStatus(200)
            ->assertJsonStructure(['data', 'meta']);
    }

    public function test_create_user_with_role(): void
    {
        $this->actingAsSuperadmin();

        $this->postJson('/api/v1/users', [
            'email' => 'karyawan.baru@lms.local',
            'password' => 'rahasia123',
            'role_codes' => ['employee'],
        ])->assertStatus(201);

        $this->assertDatabaseHas('users', ['email' => 'karyawan.baru@lms.local']);
        $this->assertDatabaseHas('user_roles', [
            'user_id' => User::where('email', 'karyawan.baru@lms.local')->value('id'),
            'role_id' => Role::where('code', 'employee')->value('id'),
        ]);
    }

    public function test_update_user_and_toggle_status(): void
    {
        $this->actingAsSuperadmin();

        $user = User::where('email', 'it.dev@lms.local')->firstOrFail();

        $this->patchJson("/api/v1/users/{$user->id}", [
            'preferred_language' => 'en',
            'role_codes' => ['employee', 'manager'],
        ])->assertStatus(422);

        $this->patchJson("/api/v1/users/{$user->id}", [
            'preferred_language' => 'en',
            'role_codes' => ['manager'],
        ])->assertStatus(200);

        $this->assertSame('en', $user->fresh()->preferred_language);
        $this->assertSame(['manager'], $user->fresh()->roles()->pluck('code')->all());

        $this->postJson("/api/v1/users/{$user->id}/toggle-status")
            ->assertStatus(200)
            ->assertJsonPath('data.is_active', false);
    }

    public function test_role_and_permission_endpoints(): void
    {
        $this->actingAsSuperadmin();

        $this->getJson('/api/v1/roles')
            ->assertStatus(200)
            ->assertJsonStructure(['data', 'meta']);

        $this->getJson('/api/v1/permissions')
            ->assertStatus(200)
            ->assertJsonStructure(['data', 'meta']);

        $this->postJson('/api/v1/roles', [
            'name' => 'Auditor Internal',
            'permission_codes' => ['sop.view', 'reports.view'],
        ])->assertStatus(201);

        $this->assertDatabaseHas('roles', ['code' => 'auditor_internal']);
    }

    public function test_system_settings_read_and_update(): void
    {
        $this->actingAsSuperadmin();

        $this->getJson('/api/v1/system-settings')
            ->assertStatus(200)
            ->assertJsonStructure(['data', 'meta']);

        $this->putJson('/api/v1/system-settings/session_timeout', [
            'value' => '60',
            'description' => 'Masa aktif sesi (menit)',
        ])->assertStatus(200)
            ->assertJsonPath('data.value', '60');

        $this->assertDatabaseHas('system_settings', ['key' => 'session_timeout', 'value' => '60']);
    }

    public function test_hris_field_mapping_crud(): void
    {
        $this->actingAsSuperadmin();

        $this->getJson('/api/v1/hris/field-mappings')
            ->assertStatus(200)
            ->assertJsonStructure(['data', 'meta']);

        $response = $this->postJson('/api/v1/hris/field-mappings', [
            'hris_field' => 'branch_name',
            'lms_entity' => 'employees',
            'lms_field' => 'work_location',
            'is_required' => false,
        ])->assertStatus(201);

        $id = $response->json('data.id');

        $this->patchJson("/api/v1/hris/field-mappings/{$id}", [
            'is_required' => true,
        ])->assertStatus(200);

        $this->deleteJson("/api/v1/hris/field-mappings/{$id}")
            ->assertStatus(200);

        $this->assertDatabaseMissing('hris_field_mappings', ['id' => $id]);
    }

    public function test_certificate_template_crud(): void
    {
        $this->actingAsSuperadmin();

        $this->getJson('/api/v1/certificate-templates')
            ->assertStatus(200)
            ->assertJsonStructure(['data', 'meta']);

        $response = $this->postJson('/api/v1/certificate-templates', [
            'code' => 'SAFETY-2026',
            'name' => 'Sertifikat Keselamatan Kerja',
            'template_storage_key' => 'templates/safety-2026.pdf',
            'validity_months' => 12,
        ])->assertStatus(201);

        $id = $response->json('data.id');

        $this->patchJson("/api/v1/certificate-templates/{$id}", [
            'validity_months' => 24,
        ])->assertStatus(200);

        $this->deleteJson("/api/v1/certificate-templates/{$id}")
            ->assertStatus(200);

        $this->assertDatabaseMissing('certificate_templates', ['id' => $id]);
    }

    public function test_department_and_position_crud(): void
    {
        $this->actingAsSuperadmin();

        $department = $this->postJson('/api/v1/departments', [
            'external_hris_id' => 'HRIS-DEP-99',
            'code' => 'FIN-NEW',
            'name' => 'Finance Baru',
        ])->assertStatus(201);

        $departmentId = $department->json('data.id');

        $this->patchJson("/api/v1/departments/{$departmentId}", [
            'name' => 'Finance & Akuntansi',
        ])->assertStatus(200);

        $position = $this->postJson('/api/v1/positions', [
            'external_hris_id' => 'HRIS-POS-99',
            'code' => 'FIN_ANALYST',
            'name' => 'Financial Analyst',
            'department_id' => $departmentId,
        ])->assertStatus(201);

        $positionId = $position->json('data.id');

        $this->patchJson("/api/v1/positions/{$positionId}", [
            'name' => 'Senior Financial Analyst',
        ])->assertStatus(200);

        // Departemen masih dipakai jabatan → ditolak
        $this->deleteJson("/api/v1/departments/{$departmentId}")
            ->assertStatus(409);

        $this->deleteJson("/api/v1/positions/{$positionId}")
            ->assertStatus(200);

        $this->deleteJson("/api/v1/departments/{$departmentId}")
            ->assertStatus(200);

        $this->assertDatabaseMissing('departments', ['id' => $departmentId]);
    }

    public function test_employee_crud(): void
    {
        $this->actingAsSuperadmin();

        $response = $this->postJson('/api/v1/employees', [
            'external_hris_id' => 'HRIS-9999',
            'full_name' => 'Peserta Uji Coba',
            'work_email' => 'uji.coba@lms.local',
            'employment_status' => 'active',
        ])->assertStatus(201);

        $id = $response->json('data.id');

        $this->patchJson("/api/v1/employees/{$id}", [
            'employment_status' => 'inactive',
        ])->assertStatus(200)
            ->assertJsonPath('data.employment_status', 'inactive');

        $this->deleteJson("/api/v1/employees/{$id}")
            ->assertStatus(200);

        $this->assertDatabaseMissing('employees', ['id' => $id]);
    }

    public function test_permission_is_enforced_for_employee_role(): void
    {
        $this->seed();

        $employee = User::where('email', 'it.dev@lms.local')->firstOrFail();
        $this->actingAs($employee);

        $this->getJson('/api/v1/users')->assertStatus(403);
        $this->postJson('/api/v1/roles', ['name' => 'Hak Akses Tinggi'])->assertStatus(403);
        $this->putJson('/api/v1/system-settings/app_name', ['value' => 'Hacked'])->assertStatus(403);
    }
}
