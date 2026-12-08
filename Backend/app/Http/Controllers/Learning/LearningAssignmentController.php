<?php

namespace App\Http\Controllers\Learning;

use App\Http\Controllers\Controller;
use App\Models\LearningAssignment;
use App\Models\Employee;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class LearningAssignmentController extends Controller
{
    /** GET /api/v1/learning-assignments — daftar assignment (scope:personal untuk employee). */
    public function index(Request $request)
    {
        $validated = $request->validate([
            'employee_id' => ['nullable', 'uuid'],
            'status' => ['nullable', 'in:assigned,in_progress,completed,overdue'],
            'learning_path_id' => ['nullable', 'uuid'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $employeeId = $validated['employee_id'] ?? null;

        // Jika tidak ada employee_id dan user bukan superadmin, pakai scope personal
        if (! $employeeId) {
            $employee = $request->user()->employee()->first();
            if (! $employee) {
                return $this->error('EMPLOYEE_NOT_FOUND', __('api.employee.not_found'), 404);
            }
            $employeeId = $employee->id;
        }

        $query = LearningAssignment::where('employee_id', $employeeId)
            ->with('learningPath:id,code,title_id,title_en')
            ->orderBy('assigned_at', 'desc');

        if (! empty($validated['status'])) {
            $query->where('status', $validated['status']);
        }
        if (! empty($validated['learning_path_id'])) {
            $query->where('learning_path_id', $validated['learning_path_id']);
        }

        $assignments = $query->paginate($validated['per_page'] ?? 15);

        return response()->json([
            'data' => $assignments->items(),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
                'employee_id' => $employeeId,
                'current_page' => $assignments->currentPage(),
                'per_page' => $assignments->perPage(),
                'total' => $assignments->total(),
                'last_page' => $assignments->lastPage(),
            ],
        ]);
    }

    /** POST /api/v1/learning-assignments — buat assignment baru (manager). */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'employee_id' => ['required', 'uuid', 'exists:employees,id'],
            'assignment_source' => ['required', 'in:manual,path,role'],
            'learning_path_id' => ['sometimes', 'nullable', 'uuid', 'exists:learning_paths,id'],
            'item_type' => ['sometimes', 'nullable', 'in:course,sop,assessment'],
            'item_id' => ['sometimes', 'nullable', 'uuid'],
            'is_mandatory' => ['sometimes', 'boolean'],
            'status' => ['sometimes', 'in:assigned,in_progress,completed,overdue'],
            'due_at' => ['sometimes', 'nullable', 'date'],
        ]);

        return DB::transaction(function () use ($validated, $request) {
            $assignment = LearningAssignment::create([
                'id' => (string) \Illuminate\Support\Str::uuid(),
                'employee_id' => $validated['employee_id'],
                'assignment_source' => $validated['assignment_source'],
                'learning_path_id' => $validated['learning_path_id'] ?? null,
                'item_type' => $validated['item_type'] ?? null,
                'item_id' => $validated['item_id'] ?? null,
                'is_mandatory' => $validated['is_mandatory'] ?? true,
                'status' => $validated['status'] ?? 'assigned',
                'assigned_at' => now(),
                'due_at' => $validated['due_at'] ?? null,
                'completed_at' => null,
            ]);

            app(\App\Services\Audit\AuditLogger::class)->record(
                'learning_assignment', 'learning_assignment_created', 'learning_assignment', $assignment->id, null, $validated
            );

            return response()->json([
                'data' => $assignment->fresh(['employee', 'learningPath']),
                'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
            ], 201);
        });
    }

    /** GET /api/v1/learning-assignments/{id} — detail assignment. */
    public function show(Request $request, string $id)
    {
        $assignment = LearningAssignment::with(['employee', 'learningPath'])->find($id);
        if (! $assignment) {
            return $this->error('LEARNING_ASSIGNMENT_NOT_FOUND', __('api.learning_assignment.not_found'), 404);
        }

        return response()->json([
            'data' => $assignment->fresh(['employee', 'learningPath']),
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** PATCH /api/v1/learning-assignments/{id} — update assignment (status, due_at). */
    public function update(Request $request, string $id)
    {
        $assignment = LearningAssignment::find($id);
        if (! $assignment) {
            return $this->error('LEARNING_ASSIGNMENT_NOT_FOUND', __('api.learning_assignment.not_found'), 404);
        }

        $validated = $request->validate([
            'status' => ['sometimes', 'in:assigned,in_progress,completed,overdue'],
            'due_at' => ['sometimes', 'nullable', 'date'],
            'completed_at' => ['sometimes', 'nullable', 'date'],
        ]);

        $assignment->update($validated);

        return response()->json([
            'data' => $assignment->fresh(['employee', 'learningPath']),
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** DELETE /api/v1/learning-assignments/{id} — hapus assignment. */
    public function destroy(Request $request, string $id)
    {
        $assignment = LearningAssignment::find($id);
        if (! $assignment) {
            return $this->error('LEARNING_ASSIGNMENT_NOT_FOUND', __('api.learning_assignment.not_found'), 404);
        }

        $assignment->delete();

        app(\App\Services\Audit\AuditLogger::class)->record(
            'learning_assignment', 'learning_assignment_deleted', 'learning_assignment', $id, null, null
        );

        return response()->json([
            'data' => ['id' => $id, 'deleted' => true],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** POST /api/v1/learning-assignments/{id}/mark-completed — tandai selesai. */
    public function markCompleted(Request $request, string $id)
    {
        $assignment = LearningAssignment::find($id);
        if (! $assignment) {
            return $this->error('LEARNING_ASSIGNMENT_NOT_FOUND', __('api.learning_assignment.not_found'), 404);
        }

        $assignment->update([
            'status' => 'completed',
            'completed_at' => now(),
        ]);

        return response()->json([
            'data' => ['id' => $assignment->id, 'status' => 'completed', 'completed_at' => $assignment->completed_at?->toISOString()],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    private function error(string $code, string $message, int $status)
    {
        return response()->json([
            'error' => ['code' => $code, 'message' => $message, 'details' => (object) []],
        ], $status);
    }
}
