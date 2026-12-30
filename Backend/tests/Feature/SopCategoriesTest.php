<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SopCategoriesTest extends TestCase
{
    use RefreshDatabase;

    public function test_sop_categories_requires_auth(): void
    {
        $this->getJson('/api/v1/sop-categories')
            ->assertStatus(401);
    }

    public function test_list_sop_categories(): void
    {
        $this->seed();
        $this->actingAs(User::where('email', 'admin@lms.local')->firstOrFail());

        $response = $this->getJson('/api/v1/sop-categories')
            ->assertStatus(200)
            ->assertJsonStructure([
                'data' => [['code', 'name', 'name_id', 'name_en', 'risk_level', 'sops_count']],
                'meta' => ['timestamp', 'locale'],
            ]);

        $codes = array_column($response->json('data'), 'code');
        $this->assertContains('OPS', $codes);
        $this->assertContains('HSE', $codes);
    }
}
