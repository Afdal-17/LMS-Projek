<?php

namespace Tests\Feature;

use App\Models\Assessment;
use App\Models\Employee;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AssessmentTest extends TestCase
{
    use RefreshDatabase;
    public function test_assessment_catalog_can_be_listed(): void
    {
        $this->seed();
        $user = User::first();
        
        $superAdminRole = \App\Models\Role::firstOrCreate(['code' => 'superadmin'], ['name' => 'Super Admin']);
        $user->roles()->syncWithoutDetaching([$superAdminRole->id => ['scope_type' => 'global']]);

        $this->actingAs($user);

        $response = $this->getJson('/api/v1/assessments');
        $response->assertStatus(200)
            ->assertJsonStructure(['data', 'meta']);
    }

    public function test_employee_can_start_assessment_and_submit_answers(): void
    {
        $this->seed();
        $employee = Employee::first();
        $user = $employee->user;
        
        $superAdminRole = \App\Models\Role::firstOrCreate(['code' => 'superadmin'], ['name' => 'Super Admin']);
        $user->roles()->syncWithoutDetaching([$superAdminRole->id => ['scope_type' => 'global']]);

        $this->actingAs($user);

        $assessment = Assessment::with('questions.options')->first();
        $this->assertNotNull($assessment);

        // 1. Start attempt
        $startRes = $this->postJson("/api/v1/assessments/{$assessment->id}/start");
        $startRes->assertStatus(201);
        $attemptId = $startRes->json('data.id');
        $this->assertNotNull($attemptId);

        // 2. Prepare answers (jawab benar semua)
        $answers = [];
        foreach ($assessment->questions as $q) {
            $correctOpt = $q->options->firstWhere('is_correct', true);
            $answers[] = [
                'question_id' => $q->id,
                'selected_option_id' => $correctOpt ? $correctOpt->id : null,
            ];
        }

        // 3. Submit attempt
        $submitRes = $this->postJson("/api/v1/assessment-attempts/{$attemptId}/submit", [
            'answers' => $answers,
        ]);

        $submitRes->assertStatus(200);
        $this->assertEquals(100.00, (float)$submitRes->json('data.score'));
        $this->assertEquals('passed', $submitRes->json('data.status'));
    }
}
