<?php

namespace App\Http\Controllers\System;

use App\Http\Controllers\Controller;
use App\Models\Permission;
use App\Models\Role;
use App\Models\RolePermission;
use App\Services\Audit\AuditLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class RoleController extends Controller
{
    /**
     * GET /api/v1/roles — daftar peran beserta permissionnya.
     */
    public function index(Request $request)
    {
        $roles = Role::with('permissions:id,code,module,description')
            ->withCount('users')
            ->orderBy('name')
            ->get();

        return response()->json([
            'data' => $roles,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }

    /**
     * POST /api/v1/roles — buat peran baru (mis. "Tambah Peran" di frontend).
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:255'],
            'code' => ['nullable', 'string', 'max:50', 'alpha_dash', Rule::unique('roles', 'code')],
            'default_scope' => ['nullable', Rule::in(['global', 'department', 'team', 'personal'])],
            'permission_codes' => ['nullable', 'array'],
            'permission_codes.*' => ['string', Rule::exists('permissions', 'code')],
        ]);

        $code = $validated['code'] ?? Str::slug($validated['name'], '_');

        if (Role::where('code', $code)->exists()) {
            throw ValidationException::withMessages([
                'code' => __('api.role.exists'),
            ]);
        }

        $role = Role::create([
            'code' => $code,
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'default_scope' => $validated['default_scope'] ?? 'personal',
        ]);

        // Pivot role_permissions memakai UUID pk, jadi diisi lewat model
        // (bukan sync()) agar listener AppServiceProvider ikut memicu.
        if (! empty($validated['permission_codes'])) {
            $permissions = Permission::whereIn('code', $validated['permission_codes'])->get();

            foreach ($permissions as $permission) {
                RolePermission::updateOrCreate([
                    'role_id' => $role->id,
                    'permission_id' => $permission->id,
                ]);
            }
        }

        app(AuditLogger::class)->record('system', 'role_created', 'role', $role->id, null, [
            'code' => $role->code,
            'name' => $role->name,
            'permission_codes' => $validated['permission_codes'] ?? [],
        ]);

        return response()->json([
            'data' => $role->load('permissions:id,code,module,description'),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ], 201);
    }

    /**
     * PATCH /api/v1/roles/{id} — ubah nama, deskripsi, cakupan, atau permission peran.
     */
    public function update(Request $request, string $id)
    {
        $role = Role::findOrFail($id);

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:100'],
            'description' => ['sometimes', 'nullable', 'string', 'max:255'],
            'default_scope' => ['sometimes', Rule::in(['global', 'department', 'team', 'personal'])],
            'permission_codes' => ['sometimes', 'array'],
            'permission_codes.*' => ['string', Rule::exists('permissions', 'code')],
        ]);

        $permissionCodes = $validated['permission_codes'] ?? null;
        unset($validated['permission_codes']);

        $old = $role->only(array_keys($validated));
        $role->fill($validated)->save();

        if ($permissionCodes !== null) {
            $permissions = Permission::whereIn('code', $permissionCodes)->get();

            foreach ($permissions as $permission) {
                RolePermission::updateOrCreate([
                    'role_id' => $role->id,
                    'permission_id' => $permission->id,
                ]);
            }

            RolePermission::where('role_id', $role->id)
                ->whereNotIn('permission_id', $permissions->pluck('id')->all())
                ->delete();
        }

        app(AuditLogger::class)->record('system', 'role_updated', 'role', $role->id, $old, $validated);

        return response()->json([
            'data' => $role->fresh('permissions:id,code,module,description'),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }
}
