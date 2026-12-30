<?php

namespace App\Http\Controllers\Learning;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\LearningMaterial;
use App\Models\Lesson;
use App\Models\LessonTranslation;
use App\Services\Audit\AuditLogger;
use App\Support\Localized;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class LessonController extends Controller
{
    /** GET /api/v1/courses/{course_id}/lessons — daftar lesson dalam course. */
    public function index(Request $request, string $course_id)
    {
        $course = Course::find($course_id);
        if (! $course) {
            return $this->error('COURSE_NOT_FOUND', __('api.course.not_found'), 404);
        }

        $locale = $request->attributes->get('locale', 'id');

        $lessons = $course->lessons()
            ->with('translations')
            ->orderBy('sequence_order')
            ->get();

        return response()->json([
            'data' => $lessons->map(fn (Lesson $lesson) => [
                'id' => $lesson->id,
                'sequence_order' => $lesson->sequence_order,
                'title' => Localized::fromTranslations($lesson, 'title', $locale) ?: $lesson->title,
                'title_id' => $lesson->translations->firstWhere('language_code', 'id')?->title ?? $lesson->title,
                'title_en' => $lesson->translations->firstWhere('language_code', 'en')?->title ?? null,
                'content_type' => $lesson->content_type,
                'duration_seconds' => $lesson->duration_seconds,
                'is_mandatory' => false,
                'status' => 'published',
                'materials_count' => $lesson->materials()->count(),
            ]),
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $locale],
        ]);
    }

    /** POST /api/v1/courses/{course_id}/lessons — buat lesson baru. */
    public function store(Request $request, string $course_id)
    {
        $course = Course::find($course_id);
        if (! $course) {
            return $this->error('COURSE_NOT_FOUND', __('api.course.not_found'), 404);
        }

        $validated = $request->validate([
            'sequence_order' => ['required', 'integer', 'min:0'],
            'content_type' => ['required', 'in:video,pdf,document,text,embed'],
            'title_id' => ['required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'description_id' => ['nullable', 'string'],
            'description_en' => ['nullable', 'string'],
            'duration_seconds' => ['nullable', 'integer', 'min:0'],
            'is_mandatory' => ['sometimes', 'boolean'],
            'status' => ['sometimes', 'in:draft,published,archived'],
        ]);

        return DB::transaction(function () use ($validated, $course_id, $request) {
            $lessonId = (string) Str::uuid();
            $maxOrder = Lesson::where('course_id', $course_id)->max('sequence_order') ?? 0;

            $lesson = Lesson::create([
                'id' => $lessonId,
                'course_id' => $course_id,
                'sequence_order' => $validated['sequence_order'] > $maxOrder ? $validated['sequence_order'] : $maxOrder + 1,
                'title' => $validated['title_id'],
                'content_type' => $validated['content_type'],
                'duration_seconds' => $validated['duration_seconds'] ?? null,
            ]);

            LessonTranslation::create([
                'id' => (string) Str::uuid(),
                'lesson_id' => $lessonId,
                'language_code' => 'id',
                'title' => $validated['title_id'],
                'body_text' => $validated['description_id'] ?? null,
            ]);

            if (! empty($validated['title_en'])) {
                LessonTranslation::create([
                    'id' => (string) Str::uuid(),
                    'lesson_id' => $lessonId,
                    'language_code' => 'en',
                    'title' => $validated['title_en'],
                    'body_text' => $validated['description_en'] ?? null,
                ]);
            }

            app(AuditLogger::class)->record(
                'lesson', 'lesson_created', 'lesson', $lessonId, null, $validated
            );

            return response()->json([
                'data' => $lesson->fresh(['course', 'translations']),
                'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
            ], 201);
        });
    }

    /** GET /api/v1/lessons/{id} — detail lesson dengan materi. */
    public function show(Request $request, string $id)
    {
        $lesson = Lesson::with(['course', 'translations', 'materials'])->find($id);
        if (! $lesson) {
            return $this->error('LESSON_NOT_FOUND', __('api.lesson.not_found'), 404);
        }

        $locale = $request->attributes->get('locale', 'id');

        return response()->json([
            'data' => [
                'id' => $lesson->id,
                'course_id' => $lesson->course_id,
                'sequence_order' => $lesson->sequence_order,
                'title' => Localized::fromTranslations($lesson, 'title', $locale) ?: $lesson->title,
                'title_id' => $lesson->translations->firstWhere('language_code', 'id')?->title ?? $lesson->title,
                'title_en' => $lesson->translations->firstWhere('language_code', 'en')?->title ?? null,
                'content_type' => $lesson->content_type,
                'duration_seconds' => $lesson->duration_seconds,
                'materials' => $lesson->materials->map(fn (LearningMaterial $m) => [
                    'id' => $m->id,
                    'storage_key' => $m->storage_key,
                    'mime_type' => $m->mime_type,
                    'file_size' => $m->file_size,
                    'sequence_order' => $m->sequence_order,
                ])->sortBy('sequence_order')->values(),
                'created_at' => $lesson->created_at?->toISOString(),
                'updated_at' => $lesson->updated_at?->toISOString(),
            ],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $locale],
        ]);
    }

    /** PATCH /api/v1/lessons/{id} — update lesson. */
    public function update(Request $request, string $id)
    {
        $lesson = Lesson::find($id);
        if (! $lesson) {
            return $this->error('LESSON_NOT_FOUND', __('api.lesson.not_found'), 404);
        }

        $validated = $request->validate([
            'sequence_order' => ['sometimes', 'integer', 'min:0'],
            'content_type' => ['sometimes', 'in:video,pdf,document,text,embed'],
            'title_id' => ['sometimes', 'string', 'max:255'],
            'title_en' => ['sometimes', 'nullable', 'string', 'max:255'],
            'description_id' => ['sometimes', 'nullable', 'string'],
            'description_en' => ['sometimes', 'nullable', 'string'],
            'duration_seconds' => ['sometimes', 'nullable', 'integer', 'min:0'],
        ]);

        $lessonUpdates = array_intersect_key($validated, array_flip(['sequence_order', 'content_type', 'duration_seconds']));
        if (isset($validated['title_id'])) {
            $lessonUpdates['title'] = $validated['title_id'];
        }

        $old = $lesson->only(array_keys($lessonUpdates));
        if ($lessonUpdates !== []) {
            $lesson->update($lessonUpdates);
        }

        if (isset($validated['title_id']) || array_key_exists('description_id', $validated)) {
            $trId = LessonTranslation::where('lesson_id', $id)->where('language_code', 'id')->first();
            if ($trId) {
                $trId->update([
                    'title' => $validated['title_id'] ?? $trId->title,
                    'body_text' => array_key_exists('description_id', $validated) ? $validated['description_id'] : $trId->body_text,
                ]);
            } elseif (isset($validated['title_id'])) {
                LessonTranslation::create([
                    'id' => (string) Str::uuid(),
                    'lesson_id' => $id,
                    'language_code' => 'id',
                    'title' => $validated['title_id'],
                    'body_text' => $validated['description_id'] ?? null,
                ]);
            }
        }

        if (isset($validated['title_en']) || array_key_exists('description_en', $validated)) {
            $trEn = LessonTranslation::where('lesson_id', $id)->where('language_code', 'en')->first();
            if ($trEn) {
                $trEn->update([
                    'title' => $validated['title_en'] ?? $trEn->title,
                    'body_text' => array_key_exists('description_en', $validated) ? $validated['description_en'] : $trEn->body_text,
                ]);
            } elseif (! empty($validated['title_en'])) {
                LessonTranslation::create([
                    'id' => (string) Str::uuid(),
                    'lesson_id' => $id,
                    'language_code' => 'en',
                    'title' => $validated['title_en'],
                    'body_text' => $validated['description_en'] ?? null,
                ]);
            }
        }

        app(AuditLogger::class)->record(
            'lesson', 'lesson_updated', 'lesson', $id, $old, $validated
        );

        return response()->json([
            'data' => $lesson->fresh(['course', 'translations']),
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** POST /api/v1/lessons/{id}/publish */
    public function publish(Request $request, string $id)
    {
        $lesson = Lesson::find($id);
        if (! $lesson) {
            return $this->error('LESSON_NOT_FOUND', __('api.lesson.not_found'), 404);
        }

        return response()->json([
            'data' => ['id' => $lesson->id, 'status' => 'published'],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** POST /api/v1/lessons/{id}/archive */
    public function archive(Request $request, string $id)
    {
        $lesson = Lesson::find($id);
        if (! $lesson) {
            return $this->error('LESSON_NOT_FOUND', __('api.lesson.not_found'), 404);
        }

        return response()->json([
            'data' => ['id' => $lesson->id, 'status' => 'archived'],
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
