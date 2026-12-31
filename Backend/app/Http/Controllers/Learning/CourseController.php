<?php

namespace App\Http\Controllers\Learning;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\CourseTranslation;
use App\Models\Lesson;
use App\Services\Audit\AuditLogger;
use App\Support\Localized;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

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

        $canManage = $this->canManageCourses($request);

        $query = Course::with(['creator:id,email', 'creator.employee:id,user_id,full_name', 'translations'])
            ->orderBy('created_at', 'desc');

        if (! $canManage) {
            $query->where('status', 'published');
        } elseif (! empty($validated['status'])) {
            $query->where('status', $validated['status']);
        }

        if (isset($validated['mandatory'])) {
            $query->where('is_mandatory', filter_var($validated['mandatory'], FILTER_VALIDATE_BOOLEAN));
        }

        if (! empty($validated['q'])) {
            $term = '%'.$validated['q'].'%';
            $query->where(fn ($q) => $q
                ->where('code', 'like', $term)
                ->orWhereHas('translations', fn ($t) => $t->where('title', 'like', $term)));
        }

        $courses = $query->paginate($validated['per_page'] ?? 15);

        $courses->getCollection()->transform(fn (Course $course) => [
            'id' => $course->id,
            'code' => $course->code,
            'title' => Localized::fromTranslations($course, 'title', $locale),
            'title_id' => $course->translations->firstWhere('language_code', 'id')?->title,
            'title_en' => $course->translations->firstWhere('language_code', 'en')?->title,
            'description' => Localized::fromTranslations($course, 'description', $locale),
            'is_mandatory' => $course->is_mandatory,
            'status' => $course->status,
            'lessons_count' => $course->lessons()->count(),
            'created_by' => $course->creator ? [
                'id' => $course->creator->id,
                'name' => $course->creator->employee?->full_name ?? $course->creator->email,
                'work_email' => $course->creator->email,
            ] : null,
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
        $course = Course::with(['creator:id,email', 'creator.employee:id,user_id,full_name', 'translations', 'lessons.translations'])->find($id);

        if (! $course || (! $this->canManageCourses($request) && $course->status !== 'published')) {
            return $this->error('COURSE_NOT_FOUND', __('api.course.not_found'), 404);
        }

        $locale = $request->attributes->get('locale', 'id');

        return response()->json([
            'data' => [
                'id' => $course->id,
                'code' => $course->code,
                'title' => Localized::fromTranslations($course, 'title', $locale),
                'title_id' => $course->translations->firstWhere('language_code', 'id')?->title,
                'title_en' => $course->translations->firstWhere('language_code', 'en')?->title,
                'description' => Localized::fromTranslations($course, 'description', $locale),
                'is_mandatory' => $course->is_mandatory,
                'status' => $course->status,
                'created_by' => $course->creator ? [
                    'id' => $course->creator->id,
                    'name' => $course->creator->employee?->full_name ?? $course->creator->email,
                    'work_email' => $course->creator->email,
                ] : null,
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
                'is_mandatory' => $validated['is_mandatory'] ?? false,
                'status' => $validated['status'],
                'created_by' => $request->user()->id,
            ]);

            // Simpan terjemahan (sumber kebenaran judul/deskripsi ada di course_translations)
            CourseTranslation::create([
                'id' => (string) Str::uuid(),
                'course_id' => $courseId,
                'language_code' => 'id',
                'title' => $validated['title_id'],
                'description' => $validated['description_id'] ?? null,
            ]);

            if (! empty($validated['title_en'])) {
                CourseTranslation::create([
                    'id' => (string) Str::uuid(),
                    'course_id' => $courseId,
                    'language_code' => 'en',
                    'title' => $validated['title_en'],
                    'description' => $validated['description_en'] ?? null,
                ]);
            }

            app(AuditLogger::class)->record(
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
            'code' => ['sometimes', 'string', 'max:50', Rule::unique('courses', 'code')->ignore($course->id)],
            'title_id' => ['sometimes', 'string', 'max:255'],
            'title_en' => ['sometimes', 'string', 'max:255'],
            'description_id' => ['sometimes', 'nullable', 'string'],
            'description_en' => ['sometimes', 'nullable', 'string'],
            'is_mandatory' => ['sometimes', 'boolean'],
            'status' => ['sometimes', 'in:draft,published,archived'],
        ]);

        $translationKeys = ['title_id', 'title_en', 'description_id', 'description_en'];
        $courseFields = array_diff_key($validated, array_flip($translationKeys));

        $old = $course->only(array_keys($courseFields));

        if ($courseFields !== []) {
            $course->update($courseFields);
        }

        // Sinkronkan terjemahan (buat baris bila belum ada — unik per bahasa)
        foreach ([
            'id' => ['title' => 'title_id', 'description' => 'description_id'],
            'en' => ['title' => 'title_en', 'description' => 'description_en'],
        ] as $code => $fields) {
            $attrs = [];

            if (isset($validated[$fields['title']])) {
                $attrs['title'] = $validated[$fields['title']];
            }
            if (isset($validated[$fields['description']])) {
                $attrs['description'] = $validated[$fields['description']];
            }

            if ($attrs === []) {
                continue;
            }

            $translation = CourseTranslation::where('course_id', $id)
                ->where('language_code', $code)->first();

            if ($translation) {
                $translation->update($attrs);
            } elseif (isset($attrs['title'])) {
                CourseTranslation::create([
                    'course_id' => $id,
                    'language_code' => $code,
                ] + $attrs);
            }
        }

        app(AuditLogger::class)->record(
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

        app(AuditLogger::class)->record(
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

        app(AuditLogger::class)->record(
            'course', 'course_archived', 'course', $id, ['status' => $course->getOriginal('status')], ['status' => 'archived']
        );

        return response()->json([
            'data' => ['id' => $course->id, 'status' => $course->status],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** DELETE /api/v1/courses/{id} — hapus course (lesson & progress ikut cascade). */
    public function destroy(Request $request, string $id)
    {
        $course = Course::find($id);
        if (! $course) {
            return $this->error('COURSE_NOT_FOUND', __('api.course.not_found'), 404);
        }

        $old = $course->only(['code', 'title_id', 'status']);

        try {
            $course->delete();
        } catch (QueryException) {
            return $this->error('COURSE_IN_USE', __('api.course.in_use'), 409);
        }

        app(AuditLogger::class)->record(
            'course', 'course_deleted', 'course', $id, $old, null
        );

        return response()->json([
            'data' => ['id' => $id, 'deleted' => true],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    private function canManageCourses(Request $request): bool
    {
        $user = $request->user();
        if (! $user) {
            return false;
        }

        return $user->roles()
            ->whereHas('permissions', fn ($q) => $q->where('code', 'course.manage'))
            ->exists();
    }

    private function error(string $code, string $message, int $status)
    {
        return response()->json([
            'error' => ['code' => $code, 'message' => $message, 'details' => (object) []],
        ], $status);
    }
}
