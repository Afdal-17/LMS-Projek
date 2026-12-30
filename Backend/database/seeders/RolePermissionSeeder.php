<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use App\Models\RolePermission;
use Illuminate\Database\Seeder;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            ['code' => 'superadmin', 'name' => 'Super Administrator', 'default_scope' => 'global'],
            ['code' => 'hr', 'name' => 'Human Resources', 'default_scope' => 'global'],
            ['code' => 'manager', 'name' => 'Team Manager', 'default_scope' => 'team'],
            ['code' => 'employee', 'name' => 'Employee', 'default_scope' => 'personal'],
        ];

        $createdRoles = [];
        foreach ($roles as $roleData) {
            $createdRoles[$roleData['code']] = Role::updateOrCreate(
                ['code' => $roleData['code']],
                $roleData
            );
        }

        $permissions = [
            ['code' => 'auth.login', 'module' => 'auth', 'description' => 'Login ke sistem'],
            ['code' => 'auth.logout', 'module' => 'auth', 'description' => 'Logout dari sistem'],
            ['code' => 'auth.view_profile', 'module' => 'auth', 'description' => 'Melihat profil sendiri'],

            ['code' => 'org.view_departments', 'module' => 'organization', 'description' => 'Melihat daftar departemen'],
            ['code' => 'org.view_positions', 'module' => 'organization', 'description' => 'Melihat daftar posisi'],
            ['code' => 'org.view_employees', 'module' => 'organization', 'description' => 'Melihat data karyawan'],
            ['code' => 'org.manage_employees', 'module' => 'organization', 'description' => 'Mengelola data karyawan'],
            ['code' => 'org.manage_departments', 'module' => 'organization', 'description' => 'Mengelola departemen'],
            ['code' => 'org.manage_positions', 'module' => 'organization', 'description' => 'Mengelola jabatan'],

            ['code' => 'sop.view', 'module' => 'sop', 'description' => 'Melihat SOP'],
            ['code' => 'sop.acknowledge', 'module' => 'sop', 'description' => 'Mengakui versi SOP'],
            ['code' => 'sop.manage', 'module' => 'sop', 'description' => 'Mengelola SOP'],

            ['code' => 'learning.view_courses', 'module' => 'learning', 'description' => 'Melihat kursus'],
            ['code' => 'learning.view_paths', 'module' => 'learning', 'description' => 'Melihat learning path'],
            ['code' => 'learning.view_assignments', 'module' => 'learning', 'description' => 'Melihat penugasan belajar'],
            ['code' => 'learning.manage_assignments', 'module' => 'learning', 'description' => 'Mengelola penugasan belajar'],

            ['code' => 'course.view', 'module' => 'learning', 'description' => 'Melihat kursus dan konten'],
            ['code' => 'course.manage', 'module' => 'learning', 'description' => 'Mengelola kursus dan konten'],
            ['code' => 'learning_path.view', 'module' => 'learning', 'description' => 'Melihat learning path'],
            ['code' => 'learning_path.manage', 'module' => 'learning', 'description' => 'Mengelola learning path'],
            ['code' => 'learning_assignment.manage', 'module' => 'learning', 'description' => 'Mengelola penugasan belajar'],

            ['code' => 'practical_evaluation.view', 'module' => 'competency', 'description' => 'Melihat evaluasi praktik'],
            ['code' => 'practical_evaluation.manage', 'module' => 'competency', 'description' => 'Mengelola evaluasi praktik'],
            ['code' => 'evaluation_rubric.view', 'module' => 'competency', 'description' => 'Melihat rubrik evaluasi'],
            ['code' => 'evaluation_rubric.manage', 'module' => 'competency', 'description' => 'Mengelola rubrik evaluasi'],

            ['code' => 'assessment.take', 'module' => 'assessment', 'description' => 'Mengerjakan asesmen'],
            ['code' => 'assessment.manage', 'module' => 'assessment', 'description' => 'Mengelola asesmen'],

            ['code' => 'competency.view_own', 'module' => 'competency', 'description' => 'Melihat kompetensi sendiri'],
            ['code' => 'competency.view_team', 'module' => 'competency', 'description' => 'Melihat kompetensi tim'],
            ['code' => 'competency.evaluate', 'module' => 'competency', 'description' => 'Menilai evaluasi praktik'],
            ['code' => 'competency.view', 'module' => 'competency', 'description' => 'Melihat master kompetensi, syarat posisi, dan gap analysis'],
            ['code' => 'competency.manage', 'module' => 'competency', 'description' => 'Mengelola master kompetensi, level, syarat posisi, dan capaian karyawan'],

            ['code' => 'certificate.view_own', 'module' => 'certificate', 'description' => 'Melihat sertifikat sendiri'],
            ['code' => 'certificate.manage', 'module' => 'certificate', 'description' => 'Mengelola sertifikat'],

            ['code' => 'hris.sync', 'module' => 'hris', 'description' => 'Menjalankan sinkronisasi HRIS'],
            ['code' => 'hris.view_logs', 'module' => 'hris', 'description' => 'Melihat log sinkronisasi HRIS'],

            ['code' => 'reports.view', 'module' => 'reports', 'description' => 'Melihat laporan'],
            ['code' => 'reports.export', 'module' => 'reports', 'description' => 'Mengekspor laporan'],

            ['code' => 'system.settings', 'module' => 'system', 'description' => 'Mengelola pengaturan sistem'],
            ['code' => 'system.audit_logs', 'module' => 'system', 'description' => 'Melihat audit log'],
            ['code' => 'system.users', 'module' => 'system', 'description' => 'Mengelola pengguna'],
            ['code' => 'system.roles_permissions', 'module' => 'system', 'description' => 'Mengelola role dan permission'],
        ];

        $createdPermissions = [];
        foreach ($permissions as $permData) {
            $createdPermissions[$permData['code']] = Permission::updateOrCreate(
                ['code' => $permData['code']],
                $permData
            );
        }

        $rolePermissions = [
            'superadmin' => array_keys($createdPermissions),

            'hr' => [
                'auth.login', 'auth.logout', 'auth.view_profile',
                'org.view_departments', 'org.view_positions', 'org.view_employees', 'org.manage_employees',
                'org.manage_departments', 'org.manage_positions',
                'sop.view', 'sop.acknowledge', 'sop.manage',
                'learning.view_courses', 'learning.view_paths', 'learning.view_assignments', 'learning.manage_assignments',
                'course.view', 'course.manage', 'learning_path.view', 'learning_path.manage', 'learning_assignment.manage',
                'practical_evaluation.view', 'practical_evaluation.manage', 'evaluation_rubric.view', 'evaluation_rubric.manage',
                'assessment.take', 'assessment.manage',
                'competency.view_team', 'competency.evaluate', 'competency.view', 'competency.manage',
                'certificate.view_own', 'certificate.manage',
                'hris.sync', 'hris.view_logs',
                'reports.view', 'reports.export',
                'system.settings', 'system.audit_logs', 'system.users', 'system.roles_permissions',
            ],

            'manager' => [
                'auth.login', 'auth.logout', 'auth.view_profile',
                'org.view_departments', 'org.view_positions', 'org.view_employees',
                'sop.view', 'sop.acknowledge',
                'learning.view_courses', 'learning.view_paths', 'learning.view_assignments',
                'course.view', 'learning_path.view', 'learning_assignment.manage',
                'practical_evaluation.view', 'practical_evaluation.manage', 'evaluation_rubric.view',
                'assessment.take',
                'competency.view_team', 'competency.evaluate', 'competency.view',
                'certificate.view_own',
                'reports.view', 'reports.export',
            ],

            'employee' => [
                'auth.login', 'auth.logout', 'auth.view_profile',
                'sop.view', 'sop.acknowledge',
                'learning.view_courses', 'learning.view_paths', 'learning.view_assignments',
                'course.view', 'learning_path.view', 'practical_evaluation.view', 'evaluation_rubric.view',
                'assessment.take',
                'competency.view_own',
                'certificate.view_own',
                'reports.export',
            ],
        ];

        foreach ($rolePermissions as $roleCode => $permCodes) {
            $role = $createdRoles[$roleCode];
            foreach ($permCodes as $permCode) {
                if (! isset($createdPermissions[$permCode])) {
                    continue;
                }
                RolePermission::updateOrCreate(
                    ['role_id' => $role->id, 'permission_id' => $createdPermissions[$permCode]->id],
                    []
                );
            }
        }
    }
}
