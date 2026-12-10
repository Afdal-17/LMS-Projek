<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Role;
use App\Models\Permission;
use App\Models\Course;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Hash;

class CourseApiTest extends TestCase
{
    use RefreshDatabase;

    protected function createAdminWithPermission(string $email, array $codes): User
    {
        $user = User::create([
            'id' => (string) Str::uuid(),
            'email' => $email,
            'password_hash' => Hash::make('password'),
            'is_active' => true,
        ]);

        $role = Role::create([
            'id' => (string) Str::uuid(),
            'code' => 'admin_test_'.Str::random(5),
            'name' => 'Admin Test',
            'default_scope' => 'global',
        ]);

        foreach ($codes as $code) {
            $perm = Permission::firstOrCreate(
                ['code' => $code],
                ['id' => (string) Str::uuid(), 'module' => 'course']
            );
            \App\Models\RolePermission::create([
                'id' => (string) Str::uuid(),
                'role_id' => $role->id,
                'permission_id' => $perm->id,
            ]);
        }

        \App\Models\UserRole::create([
            'id' => (string) Str::uuid(),
            'user_id' => $user->id,
            'role_id' => $role->id,
            'scope_type' => 'global',
        ]);

        return $user;
    }

    public function test_can_list_courses()
    {
        $admin = $this->createAdminWithPermission('admin@lms.test', ['course.view']);
        
        Course::create([
            'id' => (string) Str::uuid(),
            'code' => 'CRS-001',
            'title_id' => 'Pelatihan Dasar',
            'status' => 'published',
            'created_by' => $admin->id,
        ]);

        $response = $this->actingAs($admin)->getJson('/api/v1/courses');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => ['id', 'code', 'title', 'status', 'lessons_count']
                ],
                'meta'
            ]);
    }

    public function test_can_create_course()
    {
        $admin = $this->createAdminWithPermission('admin2@lms.test', ['course.view', 'course.manage']);

        $response = $this->actingAs($admin)->postJson('/api/v1/courses', [
            'code' => 'CRS-NEW',
            'title_id' => 'Manajemen Proyek',
            'title_en' => 'Project Management',
            'status' => 'published',
            'is_mandatory' => true,
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.code', 'CRS-NEW')
            ->assertJsonPath('data.status', 'published');
    }
}
