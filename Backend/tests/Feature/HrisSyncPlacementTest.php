<?php

namespace Tests\Feature;

use App\Models\Department;
use App\Models\Employee;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HrisSyncPlacementTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsSuperadmin(): void
    {
        $this->seed();

        $this->actingAs(User::where('email', 'admin@lms.local')->firstOrFail());
    }

    public function test_sync_applies_department_and_manager_from_payload(): void
    {
        $this->actingAsSuperadmin();

        $manager = Employee::where('external_hris_id', 'HRIS-0001')->firstOrFail();

        $this->postJson('/api/v1/hris/sync', [
            'records' => [[
                'employee_id' => 'HRIS-TEST-001',
                'full_name' => 'Karyawan Uji',
                'work_email' => 'placement.test@lms.local',
                'department_id' => 'DEPT-IT',
                'position_id' => 'POS-IT-DEV',
                'manager_id' => 'HRIS-0001',
                'employment_status' => 'active',
            ]],
            'trigger_type' => 'manual',
            'reconcile' => false,
        ])->assertStatus(200);

        $employee = Employee::where('external_hris_id', 'HRIS-TEST-001')->firstOrFail();

        $this->assertSame(
            Department::where('external_hris_id', 'DEPT-IT')->value('id'),
            $employee->department_id
        );
        $this->assertSame(
            'POS-IT-DEV',
            $employee->position?->external_hris_id
        );
        $this->assertDatabaseHas('employee_managers', [
            'employee_id' => $employee->id,
            'manager_id' => $manager->id,
        ]);
        $this->assertDatabaseHas('users', ['email' => 'placement.test@lms.local']);
    }

    public function test_sync_keeps_existing_department_when_payload_omits_department_fields(): void
    {
        $this->actingAsSuperadmin();

        // Seeded: HRIS-0004 (IT Developer) berada di departemen Teknologi Informasi.
        $employee = Employee::where('external_hris_id', 'HRIS-0004')->firstOrFail();
        $originalDepartmentId = $employee->department_id;
        $originalManagerId = $employee->managedBy()->value('employee_managers.manager_id');

        $this->postJson('/api/v1/hris/sync', [
            'records' => [[
                'employee_id' => 'HRIS-0004',
                'full_name' => $employee->full_name,
                'work_email' => $employee->work_email,
                'employment_status' => 'active',
            ]],
            'trigger_type' => 'manual',
            'reconcile' => false,
        ])->assertStatus(200);

        $fresh = $employee->fresh();

        $this->assertNotNull($originalDepartmentId);
        $this->assertSame($originalDepartmentId, $fresh->department_id);
        $this->assertSame($originalManagerId, $fresh->managedBy()->value('employee_managers.manager_id'));
    }

    public function test_sync_without_manager_id_leaves_relation_untouched(): void
    {
        $this->actingAsSuperadmin();

        $employee = Employee::where('external_hris_id', 'HRIS-0002')->firstOrFail();
        $this->assertNull($employee->managedBy()->value('employee_managers.manager_id'));

        $this->postJson('/api/v1/hris/sync', [
            'records' => [[
                'employee_id' => 'HRIS-0002',
                'full_name' => $employee->full_name,
                'work_email' => $employee->work_email,
                'department_id' => 'DEPT-HR',
                'employment_status' => 'active',
            ]],
            'trigger_type' => 'manual',
            'reconcile' => false,
        ])->assertStatus(200);

        $this->assertNull($employee->fresh()->managedBy()->value('employee_managers.manager_id'));
    }
}
