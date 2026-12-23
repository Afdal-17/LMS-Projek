<?php

namespace App\Http\Controllers\Learning;

use App\Http\Controllers\Controller;
use App\Models\CourseProgress;
use App\Models\LessonProgress;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\Employee;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CourseProgressController extends Controller
{
    /** GET /api/v1/my/course-progress — progress course saya (scope:personal). */
    public function index(Request $request)
    {
        $employee = $request->user()->employee()->first();
        if (! $employee) {
            return $this->error('EMPLOYEE_NOT_FOUND', __('api.employee.not_found'), 404);
        }

        $validated = $request->validate([
            'status' => ['nullable', 'in:not_started,in_progress,completed'],
            'course_id' => ['nullable', 'uuid'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = CourseProgress::where('employee_id', $employee->id)
            ->with('course:id,code,title_id,title_en')
            ->orderBy('updated_at', 'desc');

        if (! empty($validated['status'])) {
            $query->where('status', $validated['status']);
        }
        if (! empty($validated['course_id'])) {
            $query->where('course_id', $validated['course_id']);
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

    /** GET /api/v1/my/course-progress/{course_id} — detail progress satu course. */
    public function show(Request $request, string $course_id)
    {
        $employee = $request->user()->employee()->first();
        if (! $employee) {
            return $this->error('EMPLOYEE_NOT_FOUND', __('api.employee.not_found'), 404);
        }

        $progress = CourseProgress::where('employee_id', $employee->id)
            ->where('course_id', $course_id)
            ->with('course')
            ->first();

        if (! $progress) {
            return $this->error('PROGRESS_NOT_FOUND', __('api.progress.not_found'), 404);
        }

        return response()->json([
            'data' => $progress->fresh(['course']),
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** POST /api/v1/my/course-progress — mulai / perbarui progress course. */
    public function store(Request $request)
    {
        $employee = $request->user()->employee()->first();
        if (! $employee) {
            return $this->error('EMPLOYEE_NOT_FOUND', __('api.employee.not_found'), 404);
        }

        $validated = $request->validate([
            'course_id' => ['required', 'uuid', 'exists:courses,id'],
            'status' => ['sometimes', 'in:not_started,in_progress,completed'],
            'completed_at' => ['sometimes', 'nullable', 'date'],
        ]);

        return DB::transaction(function () use ($validated, $employee, $request) {
            $progress = CourseProgress::updateOrCreate(
                ['employee_id' => $employee->id, 'course_id' => $validated['course_id']],
                [
                    'status' => $validated['status'] ?? 'in_progress',
                    'started_at' => now(),
                    'completed_at' => $validated['completed_at'] ?? null,
                ]
            );

            app(\App\Services\Audit\AuditLogger::class)->record(
                'course_progress', 'course_progress_updated', 'course_progress', $progress->id, null, $validated
            );

            return response()->json([
                'data' => $progress->fresh(['course']),
                'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
            ], 201);
        });
    }

    /** PATCH /api/v1/my/course-progress/{course_id} — update progress course. */
    public function update(Request $request, string $course_id)
    {
        $employee = $request->user()->employee()->first();
        if (! $employee) {
            return $this->error('EMPLOYEE_NOT_FOUND', __('api.employee.not_found'), 404);
        }

        $progress = CourseProgress::where('employee_id', $employee->id)
            ->where('course_id', $course_id)
            ->first();

        if (! $progress) {
            return $this->error('PROGRESS_NOT_FOUND', __('api.progress.not_found'), 404);
        }

        $validated = $request->validate([
            'status' => ['sometimes', 'in:not_started,in_progress,completed'],
            'completed_at' => ['sometimes', 'nullable', 'date'],
        ]);

        $progress->update($validated);

        return response()->json([
            'data' => $progress->fresh(['course']),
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
