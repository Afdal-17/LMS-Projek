<?php

namespace App\Services\Reports;

use Illuminate\Database\Query\Builder;
use Illuminate\Http\Request;

/**
 * Menerapkan data scope yang sama dengan endpoint tampilan interaktif
 * (certification spec bagian 4.2: scope enforcement pada ekspor).
 */
class ScopeFilter
{
    public function apply(Builder $query, Request $request, string $employeeColumn = 'employee_id'): Builder
    {
        $scope = $request->attributes->get('authorized_scope_type', 'personal');
        $employeeId = $request->attributes->get('current_employee_id');
        $departmentIds = $request->attributes->get('authorized_department_ids', []);

        return match ($scope) {
            'global' => $query,
            'department' => $query->whereIn(
                $employeeColumn,
                fn ($q) => $q->select('id')->from('employees')->whereIn('department_id', $departmentIds)
            ),
            'team' => $query->whereIn(
                $employeeColumn,
                fn ($q) => $q->select('employee_id')->from('employee_managers')
                    ->where('manager_id', $employeeId)
                    ->whereNull('effective_to')
            ),
            default => $query->where($employeeColumn, $employeeId),
        };
    }
}
