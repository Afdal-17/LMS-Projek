<?php

namespace App\Http\Controllers\Organization;

use App\Http\Controllers\Controller;
use App\Models\Department;
use App\Services\Audit\AuditLogger;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class DepartmentController extends Controller
{
    public function index(Request $request)
    {
        $departments = Department::withCount('employees')->orderBy('name')->get();

        return response()->json([
            'data' => $departments,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->header('Accept-Language', 'id'),
            ],
        ]);
    }

    /**
     * POST /api/v1/departments — buat departemen baru.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'external_hris_id' => ['required', 'string', 'max:100', Rule::unique('departments', 'external_hris_id')],
            'code' => ['nullable', 'string', 'max:50', Rule::unique('departments', 'code')],
            'name' => ['required', 'string', 'max:150'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $department = Department::create($validated);

        app(AuditLogger::class)->record('organization', 'department_created', 'department', $department->id, null, $validated);

        return response()->json([
            'data' => $department,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ], 201);
    }

    /**
     * PATCH /api/v1/departments/{id} — ubah departemen.
     */
    public function update(Request $request, string $id)
    {
        $department = Department::findOrFail($id);

        $validated = $request->validate([
            'external_hris_id' => ['sometimes', 'string', 'max:100', Rule::unique('departments', 'external_hris_id')->ignore($department->id)],
            'code' => ['sometimes', 'nullable', 'string', 'max:50', Rule::unique('departments', 'code')->ignore($department->id)],
            'name' => ['sometimes', 'string', 'max:150'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $old = $department->only(array_keys($validated));
        $department->fill($validated)->save();

        app(AuditLogger::class)->record('organization', 'department_updated', 'department', $department->id, $old, $validated);

        return response()->json([
            'data' => $department,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }

    /**
     * DELETE /api/v1/departments/{id} — hapus departemen (ditolak bila masih ada karyawan).
     */
    public function destroy(Request $request, string $id)
    {
        $department = Department::findOrFail($id);

        if ($department->employees()->exists() || $department->positions()->exists()) {
            abort(409, __('api.department.in_use'));
        }

        $old = $department->toArray();
        $department->delete();

        app(AuditLogger::class)->record('organization', 'department_deleted', 'department', $id, $old, null);

        return response()->json([
            'data' => null,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }
}
