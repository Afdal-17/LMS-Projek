<?php

namespace App\Http\Controllers\Sop;

use App\Http\Controllers\Controller;
use App\Models\LearningAssignment;
use App\Models\SopAcknowledgement;
use Illuminate\Http\Request;

class SopComplianceController extends Controller
{
    /**
     * GET /api/v1/sop-compliance — baris kepatuhan SOP per karyawan
     * (dibatasi cakupan data: team/department/global).
     */
    public function index(Request $request)
    {
        $validated = $request->validate([
            'sop_code' => ['nullable', 'string', 'max:50'],
            'status' => ['nullable', 'in:confirmed,notConfirmed,overdue'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $scope = $request->attributes->get('authorized_scope_type', 'personal');
        $departmentIds = $request->attributes->get('authorized_department_ids', []);
        $employeeId = $request->attributes->get('current_employee_id');
        $locale = $request->attributes->get('locale', 'id');

        $query = LearningAssignment::with(['employee:id,full_name,department_id', 'sopVersion.sop'])
            ->where('item_type', 'sop')
            ->orderBy('due_at');

        match ($scope) {
            'global' => null,
            'department' => $query->whereHas('employee', fn ($q) => $q->whereIn('department_id', $departmentIds)),
            'team' => $query->whereIn('employee_id', function ($q) use ($employeeId) {
                $q->select('employee_id')
                    ->from('employee_managers')
                    ->where('manager_id', $employeeId)
                    ->whereNull('effective_to');
            }),
            default => $query->where('employee_id', $employeeId),
        };

        if (! empty($validated['sop_code'])) {
            $query->whereHas('sopVersion.sop', fn ($q) => $q->where('sop_code', $validated['sop_code']));
        }

        $assignments = $query->paginate($validated['per_page'] ?? 20);

        // Pasangan acknowledgement sekali query (hindari N+1).
        $versionIds = collect($assignments->items())
            ->pluck('sopVersion.id')->filter()->unique()->values();

        $acknowledged = $versionIds->isEmpty()
            ? collect()
            : SopAcknowledgement::whereIn('sop_version_id', $versionIds)
                ->get()
                ->map(fn (SopAcknowledgement $ack) => $ack->sop_version_id.'|'.$ack->employee_id)
                ->flip();

        $rows = collect($assignments->items())->map(function (LearningAssignment $assignment) use ($acknowledged, $locale) {
            $sop = $assignment->sopVersion?->sop;
            $isAcknowledged = $acknowledged->has(
                ($assignment->sopVersion?->id ?? '').'|'.$assignment->employee_id
            ) || $assignment->status === 'completed';

            $overdue = ! $isAcknowledged
                && $assignment->due_at !== null
                && $assignment->due_at->isPast();

            return [
                'id' => $assignment->id,
                'name' => $assignment->employee?->full_name,
                'code' => $sop?->sop_code,
                'title' => $locale === 'en' ? ($sop?->title_en ?? $sop?->title_id) : ($sop?->title_id ?? $sop?->title_en),
                'version' => $assignment->sopVersion?->version_number,
                'status' => $isAcknowledged ? 'confirmed' : ($overdue ? 'overdue' : 'notConfirmed'),
                'due' => $assignment->due_at?->toDateString(),
            ];
        });

        if (! empty($validated['status'])) {
            $rows = $rows->where('status', $validated['status']);
        }

        return response()->json([
            'data' => $rows->values(),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $locale,
                'scope' => $scope,
                'current_page' => $assignments->currentPage(),
                'per_page' => $assignments->perPage(),
                'total' => $rows->count(),
                'last_page' => $assignments->lastPage(),
            ],
        ]);
    }
}
