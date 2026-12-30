<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardEndpointsTest extends TestCase
{
    use RefreshDatabase;

    private function seedAndActAs(string $email): void
    {
        $this->seed();

        $this->actingAs(User::where('email', $email)->firstOrFail());
    }

    public function test_dashboard_stats_returns_role_specific_metrics(): void
    {
        $this->seed();

        $expectations = [
            'admin@lms.local' => 'superadmin',
            'hr.manager@lms.local' => 'hr',
            'it.manager@lms.local' => 'manager',
            'it.dev@lms.local' => 'employee',
        ];

        foreach ($expectations as $email => $role) {
            $this->actingAs(User::where('email', $email)->firstOrFail());

            $this->getJson('/api/v1/dashboard/stats')
                ->assertStatus(200)
                ->assertJsonPath('data.role', $role)
                ->assertJsonStructure(['data', 'meta']);
        }
    }

    public function test_my_history_returns_personal_activity_feed(): void
    {
        $this->seedAndActAs('it.dev@lms.local');

        $this->getJson('/api/v1/my/history')
            ->assertStatus(200)
            ->assertJsonStructure(['data', 'meta']);
    }

    public function test_assessment_results_restricted_to_team_scope_and_above(): void
    {
        $this->seed();

        $this->actingAs(User::where('email', 'admin@lms.local')->firstOrFail());
        $this->getJson('/api/v1/assessment-results')
            ->assertStatus(200)
            ->assertJsonStructure(['data', 'meta']);

        // Employee bersifat personal < team → ditolak.
        $this->actingAs(User::where('email', 'it.dev@lms.local')->firstOrFail());
        $this->getJson('/api/v1/assessment-results')->assertStatus(403);
    }

    public function test_sop_compliance_restricted_to_team_scope_and_above(): void
    {
        $this->seed();

        $this->actingAs(User::where('email', 'hr.manager@lms.local')->firstOrFail());
        $this->getJson('/api/v1/sop-compliance')
            ->assertStatus(200)
            ->assertJsonStructure(['data', 'meta']);

        $this->actingAs(User::where('email', 'it.dev@lms.local')->firstOrFail());
        $this->getJson('/api/v1/sop-compliance')->assertStatus(403);
    }

    public function test_course_can_be_fetched_updated_and_deleted(): void
    {
        $this->seedAndActAs('admin@lms.local');

        $id = $this->postJson('/api/v1/courses', [
            'code' => 'CRS-TEST-01',
            'title_id' => 'Kursus Uji',
            'status' => 'draft',
        ])->assertStatus(201)->json('data.id');

        $this->getJson("/api/v1/courses/{$id}")
            ->assertStatus(200)
            ->assertJsonPath('data.code', 'CRS-TEST-01');

        $this->patchJson("/api/v1/courses/{$id}", [
            'title_id' => 'Kursus Uji Diubah',
        ])->assertStatus(200);

        $this->deleteJson("/api/v1/courses/{$id}")->assertStatus(200);

        $this->assertDatabaseMissing('courses', ['id' => $id]);
    }

    public function test_assessment_can_be_updated_and_deleted(): void
    {
        $this->seedAndActAs('admin@lms.local');

        $id = $this->postJson('/api/v1/assessments', [
            'code' => 'ASM-TEST-01',
            'title_id' => 'Assessment Uji',
            'passing_grade' => 70,
            'time_limit_minutes' => 15,
            'max_attempts' => 2,
            'status' => 'draft',
        ])->assertStatus(201)->json('data.id');

        $this->patchJson("/api/v1/assessments/{$id}", [
            'passing_grade' => 80,
        ])->assertStatus(200)
            ->assertJsonPath('data.passing_grade', '80.00');

        $this->deleteJson("/api/v1/assessments/{$id}")->assertStatus(200);

        $this->assertDatabaseMissing('assessments', ['id' => $id]);
    }
}
