<?php

namespace Database\Seeders;

use App\Models\Department;
use App\Models\Employee;
use App\Models\EmployeeManager;
use App\Models\Position;
use App\Models\Role;
use App\Models\User;
use App\Models\UserRole;
use Illuminate\Database\Seeder;

class UserEmployeeSeeder extends Seeder
{
    public function run(): void
    {
        $roles = Role::pluck('id', 'code');

        $accounts = [
            [
                'email' => 'admin@lms.local',
                'role' => 'superadmin',
                'scope_type' => 'global',
                'scope_department' => null,
                'employee' => [
                    'external_hris_id' => 'HRIS-0001',
                    'employee_number' => 'EMP-0001',
                    'full_name' => 'Super Administrator',
                    'department' => 'HR',
                    'position' => 'HR_MGR',
                    'work_location' => 'Head Office',
                    'join_date' => '2024-01-01',
                ],
            ],
            [
                'email' => 'hr.manager@lms.local',
                'role' => 'hr',
                'scope_type' => 'department',
                'scope_department' => 'HR',
                'employee' => [
                    'external_hris_id' => 'HRIS-0002',
                    'employee_number' => 'EMP-0002',
                    'full_name' => 'HR Manager',
                    'department' => 'HR',
                    'position' => 'HR_MGR',
                    'work_location' => 'Head Office',
                    'join_date' => '2024-01-15',
                ],
            ],
            [
                'email' => 'it.manager@lms.local',
                'role' => 'manager',
                'scope_type' => 'team',
                'scope_department' => null,
                'employee' => [
                    'external_hris_id' => 'HRIS-0003',
                    'employee_number' => 'EMP-0003',
                    'full_name' => 'IT Manager',
                    'department' => 'IT',
                    'position' => 'IT_MGR',
                    'work_location' => 'Head Office',
                    'join_date' => '2024-02-01',
                ],
            ],
            [
                'email' => 'it.dev@lms.local',
                'role' => 'employee',
                'scope_type' => 'personal',
                'scope_department' => null,
                'employee' => [
                    'external_hris_id' => 'HRIS-0004',
                    'employee_number' => 'EMP-0004',
                    'full_name' => 'IT Developer',
                    'department' => 'IT',
                    'position' => 'IT_DEV',
                    'work_location' => 'Head Office',
                    'join_date' => '2024-03-01',
                ],
            ],
            [
                'email' => 'ops.manager@lms.local',
                'role' => 'manager',
                'scope_type' => 'team',
                'scope_department' => null,
                'employee' => [
                    'external_hris_id' => 'HRIS-0005',
                    'employee_number' => 'EMP-0005',
                    'full_name' => 'Operations Manager',
                    'department' => 'OPS',
                    'position' => 'OPS_MGR',
                    'work_location' => 'Plant 1',
                    'join_date' => '2024-01-20',
                ],
            ],
        ];

        foreach ($accounts as $account) {
            $user = User::updateOrCreate(
                ['email' => $account['email']],
                [
                    'password_hash' => bcrypt('password'),
                    'preferred_language' => 'id',
                    'is_active' => true,
                ]
            );

            $roleId = $roles[$account['role']] ?? null;
            $scopeDept = $account['scope_department']
                ? Department::where('code', $account['scope_department'])->value('id')
                : null;

            if ($roleId) {
                UserRole::updateOrCreate(
                    [
                        'user_id' => $user->id,
                        'role_id' => $roleId,
                        'scope_type' => $account['scope_type'],
                        'scope_department_id' => $scopeDept,
                    ],
                    []
                );
            }

            $emp = $account['employee'];
            $departmentId = Department::where('code', $emp['department'])->value('id');
            $positionId = Position::where('code', $emp['position'])->value('id');

            Employee::updateOrCreate(
                ['external_hris_id' => $emp['external_hris_id']],
                [
                    'user_id' => $user->id,
                    'employee_number' => $emp['employee_number'],
                    'full_name' => $emp['full_name'],
                    'work_email' => $account['email'],
                    'department_id' => $departmentId,
                    'position_id' => $positionId,
                    'work_location' => $emp['work_location'],
                    'join_date' => $emp['join_date'],
                    'employment_status' => 'active',
                    'last_synced_at' => now(),
                ]
            );
        }

        // Relasi atasan: IT Developer melapor ke IT Manager
        $dev = Employee::where('external_hris_id', 'HRIS-0004')->first();
        $itManager = Employee::where('external_hris_id', 'HRIS-0003')->first();

        if ($dev && $itManager) {
            EmployeeManager::updateOrCreate(
                ['employee_id' => $dev->id, 'manager_id' => $itManager->id],
                [
                    'is_primary' => true,
                    'effective_from' => '2024-03-01',
                    'effective_to' => null,
                ]
            );
        }
    }
}
