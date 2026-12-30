<?php

namespace App\Http\Controllers\Organization;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Models\EmployeeManager;
use App\Services\Audit\AuditLogger;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class EmployeeController extends Controller
{
    public function index(Request $request)
    {
        $scopeType = $request->attributes->get('authorized_scope_type');
        $departmentIds = $request->attributes->get('authorized_department_ids', []);
        $employeeId = $request->attributes->get('current_employee_id');

        $query = Employee::with(['user', 'department', 'position', 'managedBy:id,full_name']);

        match ($scopeType) {
            'global' => null, // WHERE 1=1 — no row restriction
            'department' => $query->whereIn('department_id', $departmentIds),
            'team' => $query->whereIn('id', function ($q) use ($employeeId) {
                $q->select('employee_id')
                    ->from('employee_managers')
                    ->where('manager_id', $employeeId)
                    ->whereNull('effective_to');
            }),
            'personal' => $query->where('id', $employeeId),
            default => $query->where('id', $employeeId),
        };

        $employees = $query->paginate(20);

        return response()->json([
            'data' => $employees->items(),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->header('Accept-Language', 'id'),
                'current_page' => $employees->currentPage(),
                'per_page' => $employees->perPage(),
                'total' => $employees->total(),
                'last_page' => $employees->lastPage(),
            ],
        ]);
    }

    /**
     * POST /api/v1/employees — tambah karyawan manual (di luar HRIS).
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'external_hris_id' => ['required', 'string', 'max:100', Rule::unique('employees', 'external_hris_id')],
            'employee_number' => ['nullable', 'string', 'max:50'],
            'full_name' => ['required', 'string', 'max:200'],
            'work_email' => ['required', 'email', 'max:255', Rule::unique('employees', 'work_email')],
            'department_id' => ['nullable', 'uuid', 'exists:departments,id'],
            'position_id' => ['nullable', 'uuid', 'exists:positions,id'],
            'work_location' => ['nullable', 'string', 'max:150'],
            'join_date' => ['nullable', 'date'],
            'employment_status' => ['required', Rule::in(['active', 'inactive', 'terminated'])],
            'user_id' => ['nullable', 'uuid', 'exists:users,id'],
        ]);

        $employee = Employee::create($validated);

        app(AuditLogger::class)->record('organization', 'employee_created', 'employee', $employee->id, null, $validated);

        return response()->json([
            'data' => $employee->load(['user', 'department', 'position']),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ], 201);
    }

    /**
     * PATCH /api/v1/employees/{id} — ubah data karyawan.
     */
    public function update(Request $request, string $id)
    {
        $employee = Employee::findOrFail($id);

        $validated = $request->validate([
            'external_hris_id' => ['sometimes', 'string', 'max:100', Rule::unique('employees', 'external_hris_id')->ignore($employee->id)],
            'employee_number' => ['sometimes', 'nullable', 'string', 'max:50'],
            'full_name' => ['sometimes', 'string', 'max:200'],
            'work_email' => ['sometimes', 'email', 'max:255', Rule::unique('employees', 'work_email')->ignore($employee->id)],
            'department_id' => ['sometimes', 'nullable', 'uuid', 'exists:departments,id'],
            'position_id' => ['sometimes', 'nullable', 'uuid', 'exists:positions,id'],
            'work_location' => ['sometimes', 'nullable', 'string', 'max:150'],
            'join_date' => ['sometimes', 'nullable', 'date'],
            'employment_status' => ['sometimes', Rule::in(['active', 'inactive', 'terminated'])],
            'user_id' => ['sometimes', 'nullable', 'uuid', 'exists:users,id'],
        ]);

        $old = $employee->only(array_keys($validated));
        $employee->fill($validated)->save();

        app(AuditLogger::class)->record('organization', 'employee_updated', 'employee', $employee->id, $old, $validated);

        return response()->json([
            'data' => $employee->fresh(['user', 'department', 'position']),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }

    /**
     * PUT /api/v1/employees/{id}/manager — tetapkan, ganti, atau bersihkan atasan karyawan.
     * Atasan menjadi sumber cakupan tim (laporan, sertifikat, penugasan, kepatuhan SOP).
     */
    public function setManager(Request $request, string $id)
    {
        $employee = Employee::findOrFail($id);

        $validated = $request->validate([
            'manager_id' => ['nullable', 'uuid', 'exists:employees,id', Rule::notIn([$id])],
        ]);

        $managerId = $validated['manager_id'] ?? null;

        $active = EmployeeManager::where('employee_id', $employee->id)->whereNull('effective_to');
        $oldManagerIds = (clone $active)->pluck('manager_id')->all();
        $active->delete();

        if ($managerId !== null) {
            EmployeeManager::updateOrCreate(
                ['employee_id' => $employee->id, 'manager_id' => $managerId],
                [
                    'is_primary' => true,
                    'effective_from' => $employee->join_date?->toDateString() ?? now()->toDateString(),
                    'effective_to' => null,
                ]
            );
        }

        app(AuditLogger::class)->record(
            'organization',
            'employee_manager_updated',
            'employee',
            $employee->id,
            ['manager_ids' => $oldManagerIds],
            ['manager_ids' => $managerId ? [$managerId] : []],
        );

        return response()->json([
            'data' => $employee->fresh(['managedBy:id,full_name']),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->header('Accept-Language', 'id'),
            ],
        ]);
    }

    /**
     * DELETE /api/v1/employees/{id} — hapus karyawan.
     * Ditolak (409) bila masih menjadi pemilik SOP, penilai, atau pengakui SOP.
     */
    public function destroy(Request $request, string $id)
    {
        $employee = Employee::findOrFail($id);
        $old = $employee->toArray();

        try {
            $employee->delete();
        } catch (QueryException) {
            abort(409, __('api.employee.in_use'));
        }

        app(AuditLogger::class)->record('organization', 'employee_deleted', 'employee', $id, $old, null);

        return response()->json([
            'data' => null,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }
}
