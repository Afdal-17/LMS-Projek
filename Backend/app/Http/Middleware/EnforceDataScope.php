<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnforceDataScope
{
    /**
     * Scopes yang diizinkan untuk setiap role code.
     * Key = role code, Value = scope type default.
     */
    protected array $roleScopes = [
        'superadmin' => 'global',
        'hr' => 'global',
        'manager' => 'team',
        'employee' => 'personal',
    ];

    public function handle(Request $request, Closure $next, string $scopeType): Response
    {
        $user = Auth::user();

        if (! $user) {
            abort(403, 'Pengguna tidak terautentikasi.');
        }

        $authorizedScope = $this->resolveScope($user, $scopeType);

        // Simpan scope yang diotorisasi ke request untuk digunakan oleh service/repository
        $request->attributes->set('authorized_scope_type', $authorizedScope['type']);
        $request->attributes->set('authorized_department_ids', $authorizedScope['departmentIds'] ?? []);
        $request->attributes->set('current_employee_id', $authorizedScope['employeeId'] ?? null);

        return $next($request);
    }

    protected function resolveScope(User $user, string $requiredScope): array
    {
        $userRoles = $user->roles()->withPivot(['scope_type', 'scope_department_id'])->get();

        // Superadmin selalu global
        foreach ($userRoles as $role) {
            if ($role->code === 'superadmin') {
                return [
                    'type' => 'global',
                    'departmentIds' => [],
                    'employeeId' => null,
                ];
            }
        }

        $scopeHierarchy = ['global' => 4, 'department' => 3, 'team' => 2, 'personal' => 1];
        $requiredLevel = $scopeHierarchy[$requiredScope] ?? 1;

        $bestScope = null;
        $bestLevel = 0;

        foreach ($userRoles as $role) {
            $pivotScope = $role->pivot->scope_type ?? 'personal';
            $level = $scopeHierarchy[$pivotScope] ?? 1;

            if ($level >= $requiredLevel && $level > $bestLevel) {
                $bestLevel = $level;
                $bestScope = $pivotScope;
            }
        }

        if (! $bestScope) {
            abort(403, 'Anda tidak memiliki cakupan data yang cukup untuk mengakses resource ini.');
        }

        return match ($bestScope) {
            'global' => [
                'type' => 'global',
                'departmentIds' => [],
                'employeeId' => null,
            ],
            'department' => [
                'type' => 'department',
                'departmentIds' => (function () use ($userRoles, $user) {
                    $ids = $userRoles
                        ->where('pivot.scope_type', 'department')
                        ->pluck('pivot.scope_department_id')
                        ->filter()
                        ->unique()
                        ->values()
                        ->all();

                    if ($ids === [] && $user->employee?->department_id) {
                        return [$user->employee->department_id];
                    }

                    return $ids;
                })(),
                'employeeId' => null,
            ],
            'team' => [
                'type' => 'team',
                'departmentIds' => [],
                'employeeId' => $user->employee?->id,
            ],
            'personal' => [
                'type' => 'personal',
                'departmentIds' => [],
                'employeeId' => $user->employee?->id,
            ],
            default => [
                'type' => 'personal',
                'departmentIds' => [],
                'employeeId' => $user->employee?->id,
            ],
        };
    }
}
