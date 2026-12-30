<?php

namespace App\Http\Controllers\System;

use App\Http\Controllers\Controller;
use App\Models\Department;
use App\Models\Role;
use App\Models\User;
use App\Models\UserRole;
use App\Services\Audit\AuditLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    /**
     * GET /api/v1/users — daftar akun beserta perannya (permission: system.users).
     */
    public function index(Request $request)
    {
        $users = User::with([
            'roles:id,code,name,default_scope',
            'employee:id,user_id,full_name,department_id',
            'employee.department:id,name',
        ])
            ->orderBy('email')
            ->paginate(20);

        return response()->json([
            'data' => $users->items(),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
                'current_page' => $users->currentPage(),
                'per_page' => $users->perPage(),
                'total' => $users->total(),
                'last_page' => $users->lastPage(),
            ],
        ]);
    }

    /**
     * POST /api/v1/users — buat akun baru dan tentukan perannya.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')],
            'password' => ['required', 'string', 'min:8'],
            'preferred_language' => ['nullable', Rule::in(['id', 'en'])],
            'role_codes' => ['nullable', 'array', 'max:1'],
            'role_codes.*' => ['string', Rule::exists('roles', 'code')],
        ]);

        $user = User::create([
            'email' => $validated['email'],
            'password_hash' => Hash::make($validated['password']),
            'preferred_language' => $validated['preferred_language'] ?? 'id',
            'is_active' => true,
        ]);

        $this->syncRoles($user, $validated['role_codes'] ?? []);

        app(AuditLogger::class)->record(
            'system',
            'user_created',
            'user',
            $user->id,
            null,
            ['email' => $user->email, 'role_codes' => $validated['role_codes'] ?? []],
        );

        return response()->json([
            'data' => $user->load('roles:id,code,name,default_scope'),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ], 201);
    }

    /**
     * PATCH /api/v1/users/{id} — ubah data akun, kata sandi, bahasa, dan peran.
     */
    public function update(Request $request, string $id)
    {
        $user = User::findOrFail($id);

        $validated = $request->validate([
            'email' => ['sometimes', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'password' => ['sometimes', 'string', 'min:8'],
            'preferred_language' => ['sometimes', Rule::in(['id', 'en'])],
            'is_active' => ['sometimes', 'boolean'],
            'role_codes' => ['sometimes', 'array', 'max:1'],
            'role_codes.*' => ['string', Rule::exists('roles', 'code')],
        ]);

        $roleCodes = $validated['role_codes'] ?? null;
        unset($validated['role_codes']);

        if (array_key_exists('password', $validated)) {
            $user->password_hash = Hash::make($validated['password']);
            unset($validated['password']);
        }

        $user->fill($validated)->save();

        if ($roleCodes !== null) {
            $this->syncRoles($user, $roleCodes);
        }

        app(AuditLogger::class)->record('system', 'user_updated', 'user', $user->id, null, [
            'email' => $user->email,
            'role_codes' => $roleCodes,
        ]);

        return response()->json([
            'data' => $user->fresh('roles:id,code,name,default_scope'),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }

    /**
     * POST /api/v1/users/{id}/toggle-status — aktifkan / nonaktifkan akun.
     */
    public function toggleStatus(Request $request, string $id)
    {
        $user = User::findOrFail($id);

        $old = ['is_active' => $user->is_active];
        $user->is_active = ! $user->is_active;
        $user->save();

        app(AuditLogger::class)->record('system', 'user_status_changed', 'user', $user->id, $old, [
            'is_active' => $user->is_active,
        ]);

        return response()->json([
            'data' => $user->load('roles:id,code,name,default_scope'),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }

    /**
     * Sinkronkan peran user (scope mengikuti default_scope peran).
     */
    private function syncRoles(User $user, array $roleCodes): void
    {
        $roles = Role::whereIn('code', $roleCodes)->get();
        $user->loadMissing('employee');

        foreach ($roles as $role) {
            $scopeDepartmentId = null;
            if ($role->default_scope === 'department') {
                $scopeDepartmentId = $user->employee?->department_id
                    ?? ($role->code === 'hr' ? Department::where('code', 'HR')->value('id') : null);
            }

            UserRole::updateOrCreate(
                ['user_id' => $user->id, 'role_id' => $role->id],
                ['scope_type' => $role->default_scope, 'scope_department_id' => $scopeDepartmentId],
            );
        }

        UserRole::where('user_id', $user->id)
            ->whereNotIn('role_id', $roles->pluck('id')->all())
            ->delete();
    }
}
