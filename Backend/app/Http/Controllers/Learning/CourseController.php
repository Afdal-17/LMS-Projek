<?php

namespace App\Http\Controllers\Learning;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\CourseTranslation;
use App\Models\Lesson;
use App\Models\LearningMaterial;
use App\Models\CourseProgress;
use App\Models\LessonProgress;
use App\Models\Employee;
use App\Support\Localized;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class CourseController extends Controller
{
    /** GET /api/v1/courses — katalog course (dengan filter & pencarian). */
    public function index(Request $request)
    {
        $validated = $request->validate([
            'status' => ['nullable', 'in:draft,published,archived'],
            'mandatory' => ['nullable', 'boolean'],
            'q' => ['nullable', 'string', 'max:100'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $locale = $request->attributes->get('locale', 'id');

        $query = Course::with(['creator:id,name', 'translations'])
            ->orderBy('created_at', 'desc');

        if (! empty($validated['status'])) {
            $query->where('status', $validated['status']);
        }

        if (isset($validated['mandatory'])) {
            $query->where('is_mandatory', $validated['mandatory']);
        }

        if (! empty($validated['q'])) {
            $term = '%' . $validated['q'] . '%';
            $query->where(fn ($q) => $q
                ->where('code', 'like', $term)
                ->orWhere('title_id', 'like', $term)
                ->orWhere('title_en', 'like', $term));
        }

        $courses = $query->paginate($validated['per_page'] ?? 15);

        $courses->getCollection()->transform(fn (Course $course) => [
            'id' => $course->id,
            'code' => $course->code,
            'title' => Localized::pick($course, 'title', $locale),
            'title_id' => $course->title_id,
            'title_en' => $course->title_en,
            'description' => Localized::pick($course, 'description', $locale),
            'is_mandatory' => $course->is_mandatory,
            'status' => $course->status,
            'lessons_count' => $course->lessons()->count(),
            'created_by' => $course->creator?->only(['id', 'name', 'work_email']),
            'created_at' => $course->created_at?->toISOString(),
        ]);

        return response()->json([
            'data' => $courses->items(),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $locale,
                'current_page' => $courses->currentPage(),
                'per_page' => $courses->perPage(),
                'total' => $courses->total(),
                'last_page' => $courses->lastPage(),
            ],
        ]);
    }

    /** GET /api/v1/courses/{id} — detail course dengan daftar lesson. */
    public function show(Request $request, string $id)
    {
        $course = Course::with(['creator:id,name', 'translations', 'lessons.translations'])->find($id);

        if (! $course) {
            return $this->error('COURSE_NOT_FOUND', __('api.course.not_found'), 404);
        }

        $locale = $request->attributes->get('locale', 'id');

        return response()->json([
            'data' => [
                'id' => $course->id,
                'code' => $course->code,
                'title' => Localized::pick($course, 'title', $locale),
                'title_id' => $course->title_id,
                'title_en' => $course->title_en,
                'description' => Localized::pick($course, 'description', $locale),
                'is_mandatory' => $course->is_mandatory,
                'status' => $course->status,
                'created_by' => $course->creator?->only(['id', 'name', 'work_email']),
                'lessons' => $course->lessons->map(fn (Lesson $lesson) => [
                    'id' => $lesson->id,
                    'sequence_order' => $lesson->sequence_order,
                    'title' => Localized::fromTranslations($lesson, 'title', $locale),
                    'title_id' => $lesson->translations->firstWhere('language_code', 'id')?->title ?? null,
                    'title_en' => $lesson->translations->firstWhere('language_code', 'en')?->title ?? null,
                    'content_type' => $lesson->content_type,
                    'is_mandatory' => $lesson->is_mandatory,
                    'status' => $lesson->status,
                    'materials_count' => $lesson->materials()->count(),
                ])->sortBy('sequence_order')->values(),
                'created_at' => $course->created_at?->toISOString(),
                'updated_at' => $course->updated_at?->toISOString(),
            ],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $locale],
        ]);
    }

    /** POST /api/v1/courses — buat course baru. */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:50', 'unique:courses,code'],
            'title_id' => ['required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'description_id' => ['nullable', 'string'],
            'description_en' => ['nullable', 'string'],
            'is_mandatory' => ['sometimes', 'boolean'],
            'status' => ['required', 'in:draft,published,archived'],
        ]);

        return DB::transaction(function () use ($validated, $request) {
            $courseId = (string) Str::uuid();
            $course = Course::create([
                'id' => $courseId,
                'code' => $validated['code'],
                'title_id' => $validated['title_id'],
                'title_en' => $validated['title_en'] ?? null,
                'description_id' => $validated['description_id'] ?? null,
                'description_en' => $validated['description_en'] ?? null,
                'is_mandatory' => $validated['is_mandatory'] ?? false,
                'status' => $validated['status'],
                'created_by' => $request->user()->id,
            ]);

            // Simpan terjemahan
            CourseTranslation::create([
                'id' => (string) Str::uuid(),
                'course_id' => $courseId,
                'language_code' => 'id',
                'title' => $validated['title_id'],
                'description' => $validated['description_id'] ?? null,
            ]);

            if ($validated['title_en']) {
                CourseTranslation::create([
                    'id' => (string) Str::uuid(),
                    'course_id' => $courseId,
                    'language_code' => 'en',
                    'title' => $validated['title_en'],
                    'description' => $validated['description_en'] ?? null,
                ]);
            }

            app(\App\Services\Audit\AuditLogger::class)->record(
                'course', 'course_created', 'course', $courseId, null, $validated
            );

            return response()->json([
                'data' => $course->fresh(['creator', 'translations']),
                'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
            ], 201);
        });
    }

    /** PATCH /api/v1/courses/{id} — update metadata course. */
    public function update(Request $request, string $id)
    {
        $course = Course::find($id);
        if (! $course) {
            return $this->error('COURSE_NOT_FOUND', __('api.course.not_found'), 404);
        }

        $validated = $request->validate([
            'title_id' => ['sometimes', 'string', 'max:255'],
            'title_en' => ['sometimes', 'string', 'max:255'],
            'description_id' => ['sometimes', 'string'],
            'description_en' => ['sometimes', 'string'],
            'is_mandatory' => ['sometimes', 'boolean'],
            'status' => ['sometimes', 'in:draft,published,archived'],
        ]);

        $old = $course->only(array_keys($validated));
        $course->update($validated);

        // Sync terjemahan jika ada perubahan judul/deskripsi
        if (isset($validated['title_id']) || isset($validated['description_id'])) {
            $trId = CourseTranslation::where('course_id', $id)->where('language_code', 'id')->first();
            if ($trId) {
                $trId->update([
                    'title' => $validated['title_id'] ?? $trId->title,
                    'description' => $validated['description_id'] ?? $trId->description,
                ]);
            }
        }
        if (isset($validated['title_en']) || isset($validated['description_en'])) {
            $trEn = CourseTranslation::where('course_id', $id)->where('language_code', 'en')->first();
            if ($trEn) {
                $trEn->update([
                    'title' => $validated['title_en'] ?? $trEn->title,
                    'description' => $validated['description_en'] ?? $trEn->description,
                ]);
            }
        }

        app(\App\Services\Audit\AuditLogger::class)->record(
            'course', 'course_updated', 'course', $id, $old, $validated
        );

        return response()->json([
            'data' => $course->fresh(['creator', 'translations']),
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** POST /api/v1/courses/{id}/publish — terbitkan course. */
    public function publish(Request $request, string $id)
    {
        $course = Course::find($id);
        if (! $course) {
            return $this->error('COURSE_NOT_FOUND', __('api.course.not_found'), 404);
        }

        $course->update(['status' => 'published']);

        app(\App\Services\Audit\AuditLogger::class)->record(
            'course', 'course_published', 'course', $id, ['status' => $course->getOriginal('status')], ['status' => 'published']
        );

        return response()->json([
            'data' => ['id' => $course->id, 'status' => $course->status],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** POST /api/v1/courses/{id}/archive — arsipkan course. */
    public function archive(Request $request, string $id)
    {
        $course = Course::find($id);
        if (! $course) {
            return $this->error('COURSE_NOT_FOUND', __('api.course.not_found'), 404);
        }

        $course->update(['status' => 'archived']);

        app(\App\Services\Audit\AuditLogger::class)->record(
            'course', 'course_archived', 'course', $id, ['status' => $course->getOriginal('status')], ['status' => 'archived']
        );

        return response()->json([
            'data' => ['id' => $course->id, 'status' => $course->status],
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
