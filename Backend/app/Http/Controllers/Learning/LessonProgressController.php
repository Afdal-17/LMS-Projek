<?php

namespace App\Http\Controllers\Learning;

use App\Http\Controllers\Controller;
use App\Models\Lesson;
use App\Models\LessonProgress;
use App\Services\Audit\AuditLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class LessonProgressController extends Controller
{
    /** GET /api/v1/my/lesson-progress — progress lesson saya (scope:personal). */
    public function index(Request $request)
    {
        $employee = $request->user()->employee()->first();
        if (! $employee) {
            return $this->error('EMPLOYEE_NOT_FOUND', __('api.employee.not_found'), 404);
        }

        $validated = $request->validate([
            'is_completed' => ['nullable', 'boolean'],
            'lesson_id' => ['nullable', 'uuid'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = LessonProgress::where('employee_id', $employee->id)
            ->with('lesson:id,course_id,title,content_type')
            ->orderBy('updated_at', 'desc');

        if (isset($validated['is_completed'])) {
            $query->where('is_completed', $validated['is_completed']);
        }
        if (! empty($validated['lesson_id'])) {
            $query->where('lesson_id', $validated['lesson_id']);
        }

        $progresses = $query->paginate($validated['per_page'] ?? 15);

        return response()->json([
            'data' => $progresses->items(),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
                'employee_id' => $employee->id,
                'current_page' => $progresses->currentPage(),
                'per_page' => $progresses->perPage(),
                'total' => $progresses->total(),
                'last_page' => $progresses->lastPage(),
            ],
        ]);
    }

    /** POST /api/v1/my/lesson-progress — perbarui progress lesson (posisi video, mark selesai). */
    public function store(Request $request)
    {
        $employee = $request->user()->employee()->first();
        if (! $employee) {
            return $this->error('EMPLOYEE_NOT_FOUND', __('api.employee.not_found'), 404);
        }

        $validated = $request->validate([
            'lesson_id' => ['required', 'uuid', 'exists:lessons,id'],
            'last_position_seconds' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'position_seconds' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'is_completed' => ['sometimes', 'boolean'],
            'status' => ['sometimes', 'in:not_started,in_progress,completed'],
            'completed_at' => ['sometimes', 'nullable', 'date'],
        ]);

        $isCompleted = $validated['is_completed']
            ?? (($validated['status'] ?? null) === 'completed');

        return DB::transaction(function () use ($validated, $employee, $isCompleted, $request) {
            Lesson::findOrFail($validated['lesson_id']);

            $progress = LessonProgress::updateOrCreate(
                ['employee_id' => $employee->id, 'lesson_id' => $validated['lesson_id']],
                [
                    'last_position_seconds' => $validated['last_position_seconds'] ?? $validated['position_seconds'] ?? 0,
                    'is_completed' => $isCompleted,
                    'completed_at' => $isCompleted ? ($validated['completed_at'] ?? now()) : null,
                ]
            );

            app(AuditLogger::class)->record(
                'lesson_progress', 'lesson_progress_updated', 'lesson_progress', $progress->id, null, $validated
            );

            return response()->json([
                'data' => $progress->fresh(['lesson']),
                'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
            ], 201);
        });
    }

    /** PATCH /api/v1/my/lesson-progress/{lesson_id} — update progress lesson. */
    public function update(Request $request, string $lesson_id)
    {
        $employee = $request->user()->employee()->first();
        if (! $employee) {
            return $this->error('EMPLOYEE_NOT_FOUND', __('api.employee.not_found'), 404);
        }

        $progress = LessonProgress::where('employee_id', $employee->id)
            ->where('lesson_id', $lesson_id)
            ->first();

        if (! $progress) {
            return $this->error('PROGRESS_NOT_FOUND', __('api.progress.not_found'), 404);
        }

        $validated = $request->validate([
            'last_position_seconds' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'position_seconds' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'is_completed' => ['sometimes', 'boolean'],
            'status' => ['sometimes', 'in:not_started,in_progress,completed'],
            'completed_at' => ['sometimes', 'nullable', 'date'],
        ]);

        $updates = [];
        if (array_key_exists('last_position_seconds', $validated) || array_key_exists('position_seconds', $validated)) {
            $updates['last_position_seconds'] = $validated['last_position_seconds'] ?? $validated['position_seconds'] ?? 0;
        }
        if (array_key_exists('is_completed', $validated) || array_key_exists('status', $validated)) {
            $isCompleted = $validated['is_completed'] ?? (($validated['status'] ?? null) === 'completed');
            $updates['is_completed'] = $isCompleted;
            $updates['completed_at'] = $isCompleted ? ($validated['completed_at'] ?? now()) : null;
        }

        $progress->update($updates);

        return response()->json([
            'data' => $progress->fresh(['lesson']),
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
