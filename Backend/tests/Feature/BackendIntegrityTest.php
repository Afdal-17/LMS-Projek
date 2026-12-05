<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BackendIntegrityTest extends TestCase
{
    use RefreshDatabase;
    public function test_database_connection_and_core_tables(): void
    {
        $this->assertDatabaseCount('users', User::count());
        $this->assertDatabaseCount('employees', Employee::count());
        $this->assertDatabaseCount('sops', \App\Models\Sop::count());
        $this->assertDatabaseCount('assessments', \App\Models\Assessment::count());
    }

    public function test_auth_me_endpoint(): void
    {
        $this->seed();
        $user = User::first();
        $this->assertNotNull($user);
        $this->actingAs($user);

        $response = $this->getJson('/api/v1/users/me');
        $response->assertStatus(200)
            ->assertJsonStructure(['data']);
    }

    public function test_sops_list_endpoint(): void
    {
        $this->seed();
        $user = User::first();
        $superAdminRole = \App\Models\Role::firstOrCreate(['code' => 'superadmin'], ['name' => 'Super Admin', 'default_scope' => 'global']);
        $user->roles()->syncWithoutDetaching([$superAdminRole->id => ['scope_type' => 'global']]);
        
        $this->actingAs($user);

        $response = $this->getJson('/api/v1/sops');
        $response->assertStatus(200)
            ->assertJsonStructure(['data', 'meta']);
    }
}
