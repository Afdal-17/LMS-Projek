<?php

namespace App\Http\Controllers\Organization;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use Illuminate\Http\Request;

class EmployeeController extends Controller
{
    public function index(Request $request)
    {
        $scopeType = $request->attributes->get('authorized_scope_type');
        $departmentIds = $request->attributes->get('authorized_department_ids', []);
        $employeeId = $request->attributes->get('current_employee_id');

        $query = Employee::with(['user', 'department', 'position']);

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
}
