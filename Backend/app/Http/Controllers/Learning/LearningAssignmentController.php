<?php

namespace App\Http\Controllers\Learning;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Employee;
use App\Models\EmployeeManager;
use App\Models\LearningAssignment;
use App\Models\LearningPathItem;
use App\Models\Notification;
use App\Services\Audit\AuditLogger;
use App\Services\Certification\CertificateService;
use App\Services\Notification\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class LearningAssignmentController extends Controller
{
    /** GET /api/v1/learning-assignments — daftar assignment (scope:personal untuk employee). */
    public function index(Request $request)
    {
        $validated = $request->validate([
            'employee_id' => ['nullable', 'uuid'],
            'status' => ['nullable', 'in:assigned,in_progress,completed,overdue'],
            'learning_path_id' => ['nullable', 'uuid'],
            'is_mandatory' => ['nullable', 'boolean'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $scope = $request->attributes->get('authorized_scope_type', 'personal');
        $departmentIds = $request->attributes->get('authorized_department_ids', []);
        $currentEmployeeId = $request->attributes->get('current_employee_id') ?? $request->user()?->employee?->id;
        $employeeId = $validated['employee_id'] ?? null;

        $query = LearningAssignment::with(['learningPath:id,code,title_id,title_en', 'employee:id,full_name'])
            ->orderBy('assigned_at', 'desc');

        if ($scope === 'global') {
            if ($employeeId) {
                $query->where('employee_id', $employeeId);
            }
        } elseif ($scope === 'department') {
            $query->whereHas('employee', fn ($q) => $q->whereIn('department_id', $departmentIds));
            if ($employeeId) {
                $query->where('employee_id', $employeeId);
            }
        } elseif ($scope === 'team') {
            $teamIds = $currentEmployeeId
                ? EmployeeManager::where('manager_id', $currentEmployeeId)
                    ->whereNull('effective_to')
                    ->pluck('employee_id')
                    ->all()
                : [];
            $query->whereIn('employee_id', $teamIds ?: ['00000000-0000-0000-0000-000000000000']);
            if ($employeeId) {
                $query->where('employee_id', $employeeId);
            }
        } else {
            if (! $currentEmployeeId) {
                return $this->error('EMPLOYEE_NOT_FOUND', __('api.employee.not_found'), 404);
            }
            $query->where('employee_id', $currentEmployeeId);
        }

        if (! empty($validated['status'])) {
            $query->where('status', $validated['status']);
        }
        if (! empty($validated['learning_path_id'])) {
            $query->where('learning_path_id', $validated['learning_path_id']);
        }
        if (isset($validated['is_mandatory'])) {
            $query->where('is_mandatory', filter_var($validated['is_mandatory'], FILTER_VALIDATE_BOOLEAN));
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
                'id' => (string) Str::uuid(),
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

            app(AuditLogger::class)->record(
                'learning_assignment', 'learning_assignment_created', 'learning_assignment', $assignment->id, null, $validated
            );

            if ($assignment->is_mandatory) {
                $emp = Employee::find($assignment->employee_id);
                if ($emp?->user_id) {
                    Notification::create([
                        'user_id' => $emp->user_id,
                        'event_type' => 'learning_assignment_created',
                        'title_id' => 'Penugasan Pembelajaran Baru',
                        'title_en' => 'New Mandatory Learning Assignment',
                        'body_id' => 'Anda memiliki penugasan pembelajaran wajib baru.',
                        'body_en' => 'You have a new mandatory learning assignment.',
                        'reference_type' => 'learning_assignment',
                        'reference_id' => $assignment->id,
                        'channel' => 'in_app',
                        'sent_at' => now(),
                    ]);
                }
            }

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

        if (! $this->canAccess($request, $assignment)) {
            return $this->error('FORBIDDEN', __('api.forbidden'), 403);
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

        if (! $this->canAccess($request, $assignment)) {
            return $this->error('FORBIDDEN', __('api.forbidden'), 403);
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

        app(AuditLogger::class)->record(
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

        if (! $this->canAccess($request, $assignment)) {
            return $this->error('FORBIDDEN', __('api.forbidden'), 403);
        }

        if ($this->hasUnmetPrerequisite($assignment)) {
            return $this->error(
                'PREREQUISITE_NOT_MET',
                'Item prasyarat pada jalur belajar belum diselesaikan.',
                422
            );
        }

        $assignment->update([
            'status' => 'completed',
            'completed_at' => now(),
        ]);

        if ($assignment->employee) {
            $course = $assignment->item_type === 'course' ? Course::find($assignment->item_id) : null;
            $learningPath = $assignment->learningPath;
            app(CertificateService::class)
                ->issueIfEligible($assignment->employee, $course, $learningPath);
        }

        return response()->json([
            'data' => ['id' => $assignment->id, 'status' => 'completed', 'completed_at' => $assignment->completed_at?->toISOString()],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** POST /api/v1/learning-assignments/{id}/remind — kirim pengingat ke karyawan. */
    public function remind(Request $request, string $id)
    {
        $assignment = LearningAssignment::with('employee')->find($id);
        if (! $assignment) {
            return $this->error('LEARNING_ASSIGNMENT_NOT_FOUND', __('api.learning_assignment.not_found'), 404);
        }

        if (! $this->canAccess($request, $assignment)) {
            return $this->error('FORBIDDEN', __('api.forbidden'), 403);
        }

        if ($assignment->employee?->user_id) {
            app(NotificationService::class)->send(
                userId: $assignment->employee->user_id,
                eventType: 'learning_reminder',
                titleId: 'Pengingat Tugas Pembelajaran / SOP',
                titleEn: 'Learning / SOP Assignment Reminder',
                bodyId: 'Mohon segera menyelesaikan tugas pembelajaran atau konfirmasi SOP Anda.',
                bodyEn: 'Please complete your pending learning or SOP acknowledgement assignment.',
                referenceType: 'learning_assignment',
                referenceId: $assignment->id,
            );
        }

        return response()->json([
            'data' => ['id' => $assignment->id, 'reminded' => true],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    private function hasUnmetPrerequisite(LearningAssignment $assignment): bool
    {
        if (! $assignment->learning_path_id) {
            return false;
        }

        $item = LearningPathItem::where('learning_path_id', $assignment->learning_path_id)
            ->where('item_type', $assignment->item_type)
            ->where('item_id', $assignment->item_id)
            ->first();

        if (! $item || ! $item->prerequisite_item_id) {
            return false;
        }

        $prereq = LearningPathItem::find($item->prerequisite_item_id);
        if (! $prereq) {
            return false;
        }

        return ! LearningAssignment::where('employee_id', $assignment->employee_id)
            ->where('learning_path_id', $assignment->learning_path_id)
            ->where('item_type', $prereq->item_type)
            ->where('item_id', $prereq->item_id)
            ->where('status', 'completed')
            ->exists();
    }

    private function canAccess(Request $request, LearningAssignment $assignment): bool
    {
        $scope = $request->attributes->get('authorized_scope_type', 'personal');
        $departmentIds = $request->attributes->get('authorized_department_ids', []);
        $currentEmployeeId = $request->attributes->get('current_employee_id') ?? $request->user()?->employee?->id;

        if ($scope === 'global') {
            return true;
        }
        if ($scope === 'department') {
            return $assignment->employee && in_array($assignment->employee->department_id, $departmentIds, true);
        }
        if ($scope === 'team') {
            if ($currentEmployeeId && $assignment->employee_id === $currentEmployeeId) {
                return true;
            }

            return $currentEmployeeId !== null && EmployeeManager::where('manager_id', $currentEmployeeId)
                ->where('employee_id', $assignment->employee_id)
                ->whereNull('effective_to')
                ->exists();
        }

        return $currentEmployeeId !== null && $assignment->employee_id === $currentEmployeeId;
    }

    private function error(string $code, string $message, int $status)
    {
        return response()->json([
            'error' => ['code' => $code, 'message' => $message, 'details' => (object) []],
        ], $status);
    }
}
