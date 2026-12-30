<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\EmployeeManager;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EmployeeManagerTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsSuperadmin(): void
    {
        $this->seed();

        $this->actingAs(User::where('email', 'admin@lms.local')->firstOrFail());
    }

    private function employeeId(string $email): string
    {
        return Employee::where('work_email', $email)->firstOrFail()->id;
    }

    public function test_set_manager_assigns_primary_manager(): void
    {
        $this->actingAsSuperadmin();

        $employeeId = $this->employeeId('hr.manager@lms.local');
        $managerId = $this->employeeId('admin@lms.local');

        $this->putJson("/api/v1/employees/{$employeeId}/manager", ['manager_id' => $managerId])
            ->assertStatus(200)
            ->assertJsonPath('data.managed_by.0.id', $managerId);

        $this->assertDatabaseHas('employee_managers', [
            'employee_id' => $employeeId,
            'manager_id' => $managerId,
            'is_primary' => true,
            'effective_to' => null,
        ]);
    }

    public function test_set_manager_replaces_existing_manager(): void
    {
        $this->actingAsSuperadmin();

        // Seeded: IT Developer sudah melapor ke IT Manager.
        $employeeId = $this->employeeId('it.dev@lms.local');
        $newManagerId = $this->employeeId('ops.manager@lms.local');

        $this->putJson("/api/v1/employees/{$employeeId}/manager", ['manager_id' => $newManagerId])
            ->assertStatus(200);

        $active = EmployeeManager::where('employee_id', $employeeId)->whereNull('effective_to')->get();

        $this->assertCount(1, $active);
        $this->assertSame($newManagerId, $active->first()->manager_id);
    }

    public function test_clear_manager_removes_active_relation(): void
    {
        $this->actingAsSuperadmin();

        $employeeId = $this->employeeId('it.dev@lms.local');

        $this->putJson("/api/v1/employees/{$employeeId}/manager", ['manager_id' => null])
            ->assertStatus(200)
            ->assertJsonPath('data.managed_by', []);

        $this->assertDatabaseMissing('employee_managers', ['employee_id' => $employeeId]);
    }

    public function test_rejects_self_as_manager(): void
    {
        $this->actingAsSuperadmin();

        $employeeId = $this->employeeId('it.dev@lms.local');

        $this->putJson("/api/v1/employees/{$employeeId}/manager", ['manager_id' => $employeeId])
            ->assertStatus(422);
    }

    public function test_rejects_unknown_manager(): void
    {
        $this->actingAsSuperadmin();

        $employeeId = $this->employeeId('it.dev@lms.local');

        $this->putJson("/api/v1/employees/{$employeeId}/manager", [
            'manager_id' => '11111111-1111-1111-1111-111111111111',
        ])->assertStatus(422);
    }

    public function test_requires_manage_employees_permission(): void
    {
        $this->seed();
        $this->actingAs(User::where('email', 'it.dev@lms.local')->firstOrFail());

        $employeeId = $this->employeeId('it.dev@lms.local');

        $this->putJson("/api/v1/employees/{$employeeId}/manager", [
            'manager_id' => $this->employeeId('admin@lms.local'),
        ])->assertStatus(403);
    }
}
