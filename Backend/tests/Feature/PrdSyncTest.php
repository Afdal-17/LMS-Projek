<?php

namespace Tests\Feature;

use App\Models\Assessment;
use App\Models\Competency;
use App\Models\Course;
use App\Models\Department;
use App\Models\Employee;
use App\Models\EvaluationRubric;
use App\Models\LearningAssignment;
use App\Models\LearningPath;
use App\Models\LearningPathItem;
use App\Models\Notification;
use App\Models\Permission;
use App\Models\Position;
use App\Models\PracticalEvaluation;
use App\Models\Role;
use App\Models\Sop;
use App\Models\SopCategory;
use App\Models\SopTarget;
use App\Models\SopVersion;
use App\Models\User;
use App\Services\Learning\AssignmentEngine;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Tests\TestCase;

class PrdSyncTest extends TestCase
{
    use RefreshDatabase;

    private function createUserWithRole(string $roleCode, string $scopeType = 'personal', ?Department $dept = null, array $permissions = []): array
    {
        $role = Role::firstOrCreate(
            ['code' => $roleCode],
            ['name' => ucfirst($roleCode), 'description' => $roleCode, 'default_scope' => $scopeType]
        );

        foreach ($permissions as $permCode) {
            $perm = Permission::firstOrCreate(
                ['code' => $permCode],
                ['module' => 'test', 'description' => $permCode]
            );
            if (! $role->permissions()->where('permission_id', $perm->id)->exists()) {
                $role->permissions()->attach($perm->id, ['id' => (string) Str::uuid()]);
            }
        }

        $user = User::create([
            'email' => $roleCode.'-'.Str::random(6).'@example.com',
            'password_hash' => Hash::make('password123'),
            'is_active' => true,
            'preferred_locale' => 'id',
        ]);

        $user->roles()->attach($role->id, [
            'id' => (string) Str::uuid(),
            'scope_type' => $scopeType,
            'scope_department_id' => $dept?->id,
        ]);

        $employee = Employee::create([
            'external_hris_id' => 'HRIS-'.Str::random(6),
            'user_id' => $user->id,
            'full_name' => 'Test '.ucfirst($roleCode),
            'work_email' => $user->email,
            'department_id' => $dept?->id,
            'employment_status' => 'active',
            'is_active' => true,
        ]);

        return [$user, $employee];
    }

    public function test_forgot_and_reset_password_flow(): void
    {
        [$user] = $this->createUserWithRole('employee');

        $this->postJson('/api/v1/auth/forgot-password', [
            'email' => $user->email,
        ])->assertOk();

        $plainToken = 'test-reset-token-123';
        DB::table('password_reset_tokens')->where('email', $user->email)->update([
            'token' => Hash::make($plainToken),
            'created_at' => now(),
        ]);

        $this->postJson('/api/v1/auth/reset-password', [
            'email' => $user->email,
            'token' => $plainToken,
            'password' => 'newpassword123',
            'password_confirmation' => 'newpassword123',
        ])->assertOk()->assertJsonPath('data.reset', true);

        $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'newpassword123',
        ])->assertOk();
    }

    public function test_practical_evaluation_scope_and_immutability(): void
    {
        $dept = Department::create(['external_hris_id' => 'D1', 'code' => 'OPS', 'name' => 'Operations', 'is_active' => true]);
        [$empUser, $emp] = $this->createUserWithRole('employee', 'personal', $dept, ['practical_evaluation.view']);
        [, $otherEmp] = $this->createUserWithRole('employee', 'personal', $dept, ['practical_evaluation.view']);
        [$hrUser, $hrEmp] = $this->createUserWithRole('hr', 'global', $dept, ['practical_evaluation.view', 'practical_evaluation.manage']);

        $competency = Competency::create([
            'id' => (string) Str::uuid(),
            'code' => 'COMP-1',
            'name_id' => 'Kompetensi 1',
            'name_en' => 'Competency 1',
        ]);

        $rubric = EvaluationRubric::create([
            'id' => (string) Str::uuid(),
            'competency_id' => $competency->id,
            'title_id' => 'Rubrik 1',
            'title_en' => 'Rubric 1',
            'criteria_definitions' => '[]',
        ]);

        $unpublished = PracticalEvaluation::create([
            'id' => (string) Str::uuid(),
            'employee_id' => $emp->id,
            'evaluator_employee_id' => $hrEmp->id,
            'rubric_id' => $rubric->id,
            'overall_result' => 'submitted',
            'submitted_at' => now(),
            'is_published_to_employee' => false,
        ]);

        $published = PracticalEvaluation::create([
            'id' => (string) Str::uuid(),
            'employee_id' => $emp->id,
            'evaluator_employee_id' => $hrEmp->id,
            'rubric_id' => $rubric->id,
            'overall_result' => 'published',
            'submitted_at' => now(),
            'is_published_to_employee' => true,
        ]);

        PracticalEvaluation::create([
            'id' => (string) Str::uuid(),
            'employee_id' => $otherEmp->id,
            'evaluator_employee_id' => $hrEmp->id,
            'rubric_id' => $rubric->id,
            'overall_result' => 'published',
            'submitted_at' => now(),
            'is_published_to_employee' => true,
        ]);

        // Employee only sees own published evaluation
        $res = $this->actingAs($empUser)->getJson('/api/v1/practical-evaluations')->assertOk();
        $this->assertCount(1, $res->json('data'));
        $this->assertEquals($published->id, $res->json('data.0.id'));

        $this->actingAs($empUser)->getJson("/api/v1/practical-evaluations/{$unpublished->id}")->assertForbidden();

        // Submitted evaluation cannot be mutated via PATCH
        $this->actingAs($hrUser)->patchJson("/api/v1/practical-evaluations/{$unpublished->id}", [
            'evaluator_notes' => 'Tampered',
        ])->assertStatus(422);
    }

    public function test_essay_manual_grading_and_remedial_assignment(): void
    {
        [$adminUser] = $this->createUserWithRole('superadmin', 'global', null, ['assessment.manage']);
        [$empUser, $emp] = $this->createUserWithRole('employee', 'personal');

        $remedialCourse = Course::create([
            'id' => (string) Str::uuid(),
            'code' => 'REM-101',
            'status' => 'published',
            'is_mandatory' => true,
            'created_by' => $adminUser->id,
        ]);

        $assessment = Assessment::create([
            'id' => (string) Str::uuid(),
            'code' => 'ASM-ESSAY',
            'title_id' => 'Ujian Essay',
            'title_en' => 'Essay Exam',
            'passing_grade' => 70,
            'time_limit_minutes' => 30,
            'max_attempts' => 3,
            'remedial_course_id' => $remedialCourse->id,
            'status' => 'published',
        ]);

        $question = $assessment->questions()->create([
            'id' => (string) Str::uuid(),
            'question_type' => 'essay',
            'prompt_id' => 'Jelaskan prosedur K3.',
            'prompt_en' => 'Explain HSE procedure.',
            'points' => 100,
            'sequence_order' => 1,
            'is_active' => true,
        ]);

        $start = $this->actingAs($empUser)->postJson("/api/v1/assessments/{$assessment->id}/start")->assertCreated();
        $attemptId = $start->json('data.id');

        $submit = $this->actingAs($empUser)->postJson("/api/v1/assessment-attempts/{$attemptId}/submit", [
            'answers' => [[
                'question_id' => $question->id,
                'essay_answer_text' => 'Jawaban singkat',
            ]],
        ])->assertOk();

        $this->assertEquals('pending_manual_grading', $submit->json('data.status'));

        // Grade below passing_grade -> failed + remedial course assigned + notification
        $graded = $this->actingAs($adminUser)->postJson("/api/v1/assessment-attempts/{$attemptId}/grade", [
            'grades' => [[
                'question_id' => $question->id,
                'score_awarded' => 40,
            ]],
        ])->assertOk();

        $this->assertEquals('failed', $graded->json('data.status'));
        $this->assertDatabaseHas('learning_assignments', [
            'employee_id' => $emp->id,
            'assignment_source' => 'remedial_auto',
            'item_type' => 'course',
            'item_id' => $remedialCourse->id,
        ]);
        $this->assertDatabaseHas('notifications', [
            'user_id' => $empUser->id,
            'event_type' => 'assessment_failed',
        ]);
    }

    public function test_assignment_engine_auto_assigns_on_hris_reevaluate(): void
    {
        $dept = Department::create(['external_hris_id' => 'D2', 'code' => 'IT', 'name' => 'IT', 'is_active' => true]);
        $pos = Position::create(['external_hris_id' => 'P2', 'code' => 'DEV', 'name' => 'Developer', 'department_id' => $dept->id, 'is_active' => true]);
        [$empUser, $emp] = $this->createUserWithRole('employee', 'personal', $dept);
        $emp->update(['position_id' => $pos->id]);

        $course = Course::create([
            'id' => (string) Str::uuid(),
            'code' => 'ONB-1',
            'status' => 'published',
            'is_mandatory' => true,
            'created_by' => $empUser->id,
        ]);
        $path = LearningPath::create([
            'id' => (string) Str::uuid(),
            'code' => 'LP-DEV',
            'title_id' => 'Jalur Developer',
            'title_en' => 'Developer Path',
            'target_rule_type' => 'position',
            'target_position_id' => $pos->id,
            'default_due_days' => 14,
            'is_active' => true,
        ]);
        LearningPathItem::create([
            'id' => (string) Str::uuid(),
            'learning_path_id' => $path->id,
            'item_type' => 'course',
            'item_id' => $course->id,
            'sequence_order' => 1,
            'is_mandatory' => true,
        ]);

        $count = app(AssignmentEngine::class)->reevaluateForEmployee($emp, 'position_changed');
        $this->assertEquals(1, $count);
        $this->assertDatabaseHas('learning_assignments', [
            'employee_id' => $emp->id,
            'learning_path_id' => $path->id,
            'assignment_source' => 'path_auto',
        ]);
        // Re-running is idempotent
        $this->assertEquals(0, app(AssignmentEngine::class)->reevaluateForEmployee($emp, 'position_changed'));
    }

    public function test_all_ten_prd_reports_export_and_hris_webhook(): void
    {
        [$adminUser] = $this->createUserWithRole('superadmin', 'global', null, ['reports.export']);

        $reports = [
            'company-learning-overview',
            'employee-learning-history',
            'department-learning-completion',
            'sop-acknowledgement',
            'assessment-results',
            'practical-evaluation-results',
            'competency-gap-analysis',
            'certificate-validity',
            'overdue-mandatory-learning',
            'hris-sync-status',
        ];

        foreach ($reports as $report) {
            $this->actingAs($adminUser)
                ->get("/api/v1/reports/{$report}/export?format=xlsx")
                ->assertOk();
        }

        // HRIS webhook signature verification
        DB::table('system_settings')->insert([
            'key' => 'hris_webhook_secret',
            'value' => 'secret123',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        $payload = json_encode([
            'records' => [[
                'employee_id' => 'EMP-WH-1',
                'full_name' => 'Webhook User',
                'work_email' => 'webhook@example.com',
            ]],
        ]);

        $this->postJson('/api/v1/hris/webhook', json_decode($payload, true), [
            'X-HRIS-Signature' => 'invalid',
        ])->assertStatus(401);

        $sig = hash_hmac('sha256', $payload, 'secret123');
        $this->call('POST', '/api/v1/hris/webhook', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_X_HRIS_SIGNATURE' => $sig,
        ], $payload)->assertStatus(202);
    }

    public function test_learning_reminders_command_marks_overdue_and_notifies(): void
    {
        Mail::fake();
        [$empUser, $emp] = $this->createUserWithRole('employee', 'personal');

        $assignment = LearningAssignment::create([
            'id' => (string) Str::uuid(),
            'employee_id' => $emp->id,
            'assignment_source' => 'manual',
            'item_type' => 'course',
            'item_id' => (string) Str::uuid(),
            'is_mandatory' => true,
            'status' => 'assigned',
            'assigned_at' => now()->subDays(10),
            'due_at' => now()->subDay(),
        ]);

        $this->artisan('learning:send-reminders')->assertExitCode(0);

        $this->assertEquals('overdue', $assignment->fresh()->status);
        $this->assertTrue(
            Notification::where('user_id', $empUser->id)
                ->where('event_type', 'learning_overdue')
                ->exists()
        );
    }

    public function test_csrf_cookie_and_prerequisite_enforcement_and_sop_reevaluate(): void
    {
        $this->get('/api/v1/csrf-cookie')->assertNoContent();

        $dept = Department::create(['external_hris_id' => 'D3', 'code' => 'QA', 'name' => 'QA', 'is_active' => true]);
        [$empUser, $emp] = $this->createUserWithRole('employee', 'personal', $dept);

        $course1 = Course::create(['id' => (string) Str::uuid(), 'code' => 'C-1', 'status' => 'published', 'is_mandatory' => true, 'created_by' => $empUser->id]);
        $course2 = Course::create(['id' => (string) Str::uuid(), 'code' => 'C-2', 'status' => 'published', 'is_mandatory' => true, 'created_by' => $empUser->id]);
        $path = LearningPath::create([
            'id' => (string) Str::uuid(),
            'code' => 'LP-PREREQ',
            'title_id' => 'Jalur Prasyarat',
            'title_en' => 'Prereq Path',
            'target_rule_type' => 'department',
            'target_department_id' => $dept->id,
            'is_active' => true,
        ]);

        $item1 = LearningPathItem::create([
            'id' => (string) Str::uuid(),
            'learning_path_id' => $path->id,
            'item_type' => 'course',
            'item_id' => $course1->id,
            'sequence_order' => 1,
            'is_mandatory' => true,
        ]);
        $item2 = LearningPathItem::create([
            'id' => (string) Str::uuid(),
            'learning_path_id' => $path->id,
            'item_type' => 'course',
            'item_id' => $course2->id,
            'sequence_order' => 2,
            'is_mandatory' => true,
            'prerequisite_item_id' => $item1->id,
        ]);

        $cat = SopCategory::create(['code' => 'HSE', 'name_id' => 'K3', 'name_en' => 'HSE', 'risk_level' => 'high']);
        $sop = Sop::create(['id' => (string) Str::uuid(), 'sop_code' => 'SOP-QA-1', 'category_id' => $cat->code, 'owner_employee_id' => $emp->id, 'title_id' => 'SOP QA', 'title_en' => 'SOP QA', 'status' => 'active', 'is_mandatory' => true]);
        $ver = SopVersion::create(['id' => (string) Str::uuid(), 'sop_id' => $sop->id, 'version_number' => '1.0', 'file_storage_key' => 'sops/qa.pdf', 'file_checksum' => 'abc', 'effective_date' => now()->toDateString(), 'status' => 'published']);
        SopTarget::create(['id' => (string) Str::uuid(), 'sop_version_id' => $ver->id, 'target_type' => 'department', 'target_id' => $dept->id, 'due_days_after_assign' => 14]);

        $assignedCount = app(AssignmentEngine::class)->reevaluateForEmployee($emp, 'department_changed');
        $this->assertEquals(3, $assignedCount);

        $a1 = LearningAssignment::where('employee_id', $emp->id)->where('item_id', $course1->id)->firstOrFail();
        $a2 = LearningAssignment::where('employee_id', $emp->id)->where('item_id', $course2->id)->firstOrFail();

        // Cannot complete item 2 before item 1
        $this->actingAs($empUser)->postJson("/api/v1/learning-assignments/{$a2->id}/mark-completed")
            ->assertStatus(422)
            ->assertJsonPath('error.code', 'PREREQUISITE_NOT_MET');

        // Complete item 1 then item 2 succeeds
        $this->actingAs($empUser)->postJson("/api/v1/learning-assignments/{$a1->id}/mark-completed")->assertOk();
        $this->actingAs($empUser)->postJson("/api/v1/learning-assignments/{$a2->id}/mark-completed")->assertOk();
    }

    public function test_draft_sop_hidden_from_employees_and_published_serves_inline_pdf(): void
    {
        [$adminUser, $adminEmp] = $this->createUserWithRole('superadmin', 'global', null, ['sop.view', 'sop.manage']);
        [$empUser] = $this->createUserWithRole('employee', 'personal', null, ['sop.view']);

        $cat = SopCategory::create(['code' => 'OPS', 'name_id' => 'Operasional', 'name_en' => 'Operations', 'risk_level' => 'medium']);
        $draftSop = Sop::create([
            'id' => (string) Str::uuid(),
            'sop_code' => 'SOP-DRAFT-1',
            'category_id' => $cat->code,
            'owner_employee_id' => $adminEmp->id,
            'title_id' => 'SOP Draf',
            'title_en' => 'Draft SOP',
            'status' => 'draft',
            'is_mandatory' => true,
        ]);
        $draftVer = SopVersion::create([
            'id' => (string) Str::uuid(),
            'sop_id' => $draftSop->id,
            'version_number' => '1.0',
            'file_storage_key' => 'sops/test-draft.pdf',
            'file_checksum' => 'def',
            'effective_date' => now()->toDateString(),
            'status' => 'draft',
        ]);
        Storage::disk('local')->put('sops/test-draft.pdf', '%PDF-1.4 test');

        // Employee cannot see draft SOP in index, show, or download
        $empList = $this->actingAs($empUser)->getJson('/api/v1/sops')->assertOk();
        $this->assertCount(0, $empList->json('data'));
        $this->actingAs($empUser)->getJson("/api/v1/sops/{$draftSop->id}")->assertNotFound();
        $this->actingAs($empUser)->getJson("/api/v1/sops/{$draftSop->id}/versions/{$draftVer->id}/download")->assertForbidden();

        // Superadmin can still see draft SOP
        $adminList = $this->actingAs($adminUser)->getJson('/api/v1/sops')->assertOk();
        $this->assertCount(1, $adminList->json('data'));

        // Publish SOP & version -> employee can see and view inline PDF
        $draftSop->update(['status' => 'active']);
        $draftVer->update(['status' => 'published']);

        $empListAfter = $this->actingAs($empUser)->getJson('/api/v1/sops')->assertOk();
        $this->assertCount(1, $empListAfter->json('data'));

        $dl = $this->actingAs($empUser)->getJson("/api/v1/sops/{$draftSop->id}/versions/{$draftVer->id}/download")->assertOk();
        $inlineUrl = $dl->json('data.url');
        $this->assertNotEmpty($inlineUrl);
        $this->assertNotEmpty($dl->json('data.download_url'));

        $fileRes = $this->get($inlineUrl)->assertOk();
        $this->assertStringContainsString('inline', (string) $fileRes->headers->get('Content-Disposition'));
    }

    public function test_draft_course_hidden_from_employees_and_video_link_material_supported(): void
    {
        [$adminUser] = $this->createUserWithRole('superadmin', 'global', null, ['course.view', 'course.manage']);
        [$empUser] = $this->createUserWithRole('employee', 'personal', null, ['course.view']);

        $draftCourse = Course::create([
            'id' => (string) Str::uuid(),
            'code' => 'CRS-DRAFT-1',
            'status' => 'draft',
            'is_mandatory' => false,
            'created_by' => $adminUser->id,
        ]);

        // Employee cannot see draft course
        $empCourses = $this->actingAs($empUser)->getJson('/api/v1/courses')->assertOk();
        $this->assertCount(0, $empCourses->json('data'));
        $this->actingAs($empUser)->getJson("/api/v1/courses/{$draftCourse->id}")->assertNotFound();

        // Admin sees draft course
        $adminCourses = $this->actingAs($adminUser)->getJson('/api/v1/courses')->assertOk();
        $this->assertCount(1, $adminCourses->json('data'));

        // Publish course -> employee sees it
        $draftCourse->update(['status' => 'published']);
        $this->actingAs($empUser)->getJson('/api/v1/courses')->assertOk()->assertJsonCount(1, 'data');

        // Create video lesson and attach external YouTube link material
        $lessonRes = $this->actingAs($adminUser)->postJson("/api/v1/courses/{$draftCourse->id}/lessons", [
            'sequence_order' => 1,
            'content_type' => 'video',
            'title_id' => 'Video K3',
            'title_en' => 'HSE Video',
        ])->assertCreated();
        $lessonId = $lessonRes->json('data.id');

        $matRes = $this->actingAs($adminUser)->postJson("/api/v1/lessons/{$lessonId}/materials", [
            'original_name' => 'Safety Induction',
            'external_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            'duration_seconds' => 212,
        ])->assertCreated();

        $this->assertEquals('https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg', $matRes->json('data.thumbnail_url'));
        $this->assertEquals(212, $matRes->json('data.duration_seconds'));

        // Reject posting a second material to the same lesson
        $this->actingAs($adminUser)->postJson("/api/v1/lessons/{$lessonId}/materials", [
            'original_name' => 'Second Material',
            'external_url' => 'https://vimeo.com/123456',
        ])->assertStatus(422)->assertJsonPath('error.code', 'MATERIAL_LIMIT_REACHED');
    }
}
