<?php

namespace Tests\Feature;

use App\Models\Competency;
use App\Models\CompetencyLevel;
use App\Models\Employee;
use App\Models\Position;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CompetencyTest extends TestCase
{
    use RefreshDatabase;

    private function superAdmin(): User
    {
        $this->seed();
        $user = User::first();
        $role = Role::firstOrCreate(['code' => 'superadmin'], ['name' => 'Super Admin']);
        $user->roles()->syncWithoutDetaching([$role->id => ['scope_type' => 'global']]);
        $this->actingAs($user);

        return $user;
    }

    public function test_competency_with_levels_can_be_created_and_listed(): void
    {
        $this->superAdmin();

        $create = $this->postJson('/api/v1/competencies', [
            'code' => 'TST-001',
            'name_id' => 'Keselamatan Kerja',
            'name_en' => 'Work Safety',
            'levels' => [
                ['level_number' => 1, 'label_id' => 'Dasar', 'label_en' => 'Basic'],
                ['level_number' => 2, 'label_id' => 'Menengah', 'label_en' => 'Intermediate'],
                ['level_number' => 3, 'label_id' => 'Mahir', 'label_en' => 'Advanced'],
            ],
        ]);

        $create->assertStatus(201);
        $competencyId = $create->json('data.id');
        $this->assertNotNull($competencyId);

        $show = $this->getJson("/api/v1/competencies/{$competencyId}");
        $show->assertStatus(200)
            ->assertJsonPath('data.code', 'TST-001')
            ->assertJsonCount(3, 'data.levels');

        $list = $this->getJson('/api/v1/competencies?with_levels=1');
        $list->assertStatus(200)
            ->assertJsonStructure(['data', 'meta']);
    }

    public function test_gap_analysis_reflects_met_and_gap_statuses(): void
    {
        $this->superAdmin();

        // 1. Buat kompetensi + 3 level
        $competency = Competency::create([
            'id' => (string) \Illuminate\Support\Str::uuid(),
            'code' => 'TST-002',
            'name_id' => 'Pelayanan Pelanggan',
            'name_en' => 'Customer Service',
        ]);
        foreach ([1, 2, 3] as $n) {
            CompetencyLevel::create([
                'id' => (string) \Illuminate\Support\Str::uuid(),
                'competency_id' => $competency->id,
                'level_number' => $n,
                'label_id' => "Level {$n}",
                'label_en' => "Level {$n}",
            ]);
        }
        $level1 = CompetencyLevel::where('competency_id', $competency->id)->where('level_number', 1)->first();
        $level2 = CompetencyLevel::where('competency_id', $competency->id)->where('level_number', 2)->first();
        $level3 = CompetencyLevel::where('competency_id', $competency->id)->where('level_number', 3)->first();

        // 2. Buat posisi + syarat level 2
        $position = Position::create([
            'id' => (string) \Illuminate\Support\Str::uuid(),
            'external_hris_id' => 'HRIS-POS-TST',
            'code' => 'TST-POS',
            'name' => 'Test Position',
            'is_active' => true,
        ]);

        $req = $this->postJson("/api/v1/positions/{$position->id}/competencies", [
            'competency_id' => $competency->id,
            'required_level_id' => $level2->id,
        ]);
        $req->assertStatus(201);

        // 3. Buat karyawan pada posisi tsb
        $employee = Employee::create([
            'id' => (string) \Illuminate\Support\Str::uuid(),
            'external_hris_id' => 'HRIS-EMP-TST',
            'employee_number' => 'EMP-TST',
            'full_name' => 'Test Employee',
            'work_email' => 'test.employee@example.test',
            'position_id' => $position->id,
            'employment_status' => 'active',
        ]);

        // 4. Catat capaian level 1 (di bawah syarat => gap)
        $record = $this->putJson("/api/v1/employees/{$employee->id}/competencies/{$competency->id}", [
            'achieved_level_id' => $level1->id,
        ]);
        $record->assertStatus(200)
            ->assertJsonPath('meta.status', 'gap');

        // 5. Gap analysis: harus gap dengan gap=1
        $gap = $this->getJson("/api/v1/employees/{$employee->id}/competency-gap");
        $gap->assertStatus(200)
            ->assertJsonPath('data.summary.total_required', 1)
            ->assertJsonPath('data.summary.gap', 1)
            ->assertJsonPath('data.summary.met', 0)
            ->assertJsonPath('data.competencies.0.status', 'gap')
            ->assertJsonPath('data.competencies.0.gap', 1);

        // 6. Naikkan capaian ke level 2 => met
        $this->putJson("/api/v1/employees/{$employee->id}/competencies/{$competency->id}", [
            'achieved_level_id' => $level2->id,
        ])->assertStatus(200)->assertJsonPath('meta.status', 'met');

        $gap2 = $this->getJson("/api/v1/employees/{$employee->id}/competency-gap");
        $gap2->assertStatus(200)
            ->assertJsonPath('data.summary.met', 1)
            ->assertJsonPath('data.summary.gap', 0)
            ->assertJsonPath('data.summary.readiness_percent', 100);

        // 7. Naikkan ke level 3 => exceeded
        $this->putJson("/api/v1/employees/{$employee->id}/competencies/{$competency->id}", [
            'achieved_level_id' => $level3->id,
        ])->assertStatus(200)->assertJsonPath('meta.status', 'exceeded');

        // 8. Riwayat harus mencatat 3 transisi (null->1, 1->2, 2->3)
        $history = $this->getJson("/api/v1/employees/{$employee->id}/competencies/{$competency->id}/history");
        $history->assertStatus(200)->assertJsonCount(3, 'data');
    }

    public function test_gap_summary_aggregates_by_employee(): void
    {
        $this->superAdmin();

        $competency = Competency::create([
            'id' => (string) \Illuminate\Support\Str::uuid(),
            'code' => 'TST-003',
            'name_id' => 'Komunikasi',
            'name_en' => 'Communication',
        ]);
        $level1 = CompetencyLevel::create([
            'id' => (string) \Illuminate\Support\Str::uuid(),
            'competency_id' => $competency->id,
            'level_number' => 1,
            'label_id' => 'Level 1',
            'label_en' => 'Level 1',
        ]);
        $level2 = CompetencyLevel::create([
            'id' => (string) \Illuminate\Support\Str::uuid(),
            'competency_id' => $competency->id,
            'level_number' => 2,
            'label_id' => 'Level 2',
            'label_en' => 'Level 2',
        ]);

        $position = Position::create([
            'id' => (string) \Illuminate\Support\Str::uuid(),
            'external_hris_id' => 'HRIS-POS-TST2',
            'code' => 'TST-POS2',
            'name' => 'Test Position 2',
            'is_active' => true,
        ]);
        $this->postJson("/api/v1/positions/{$position->id}/competencies", [
            'competency_id' => $competency->id,
            'required_level_id' => $level2->id,
        ])->assertStatus(201);

        $employee = Employee::create([
            'id' => (string) \Illuminate\Support\Str::uuid(),
            'external_hris_id' => 'HRIS-EMP-TST2',
            'employee_number' => 'EMP-TST2',
            'full_name' => 'Summary Employee',
            'work_email' => 'summary.employee@example.test',
            'position_id' => $position->id,
            'employment_status' => 'active',
        ]);
        $this->putJson("/api/v1/employees/{$employee->id}/competencies/{$competency->id}", [
            'achieved_level_id' => $level1->id,
        ])->assertStatus(200);

        $summary = $this->getJson("/api/v1/competency-gap/summary?position_id={$position->id}");
        $summary->assertStatus(200)
            ->assertJsonStructure(['data' => ['employees', 'departments'], 'meta']);

        $empRow = collect($summary->json('data.employees'))->firstWhere('employee_id', $employee->id);
        $this->assertNotNull($empRow);
        $this->assertEquals(1, $empRow['total_required']);
        $this->assertEquals(1, $empRow['gap']);
        $this->assertEquals(0.0, (float) $empRow['readiness_percent']);
    }
}
