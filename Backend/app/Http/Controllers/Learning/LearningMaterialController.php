<?php

namespace App\Http\Controllers\Learning;

use App\Http\Controllers\Controller;
use App\Models\Lesson;
use App\Models\LearningMaterial;
use App\Support\Localized;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class LearningMaterialController extends Controller
{
    /** GET /api/v1/lessons/{lesson_id}/materials — daftar materi dalam lesson. */
    public function index(Request $request, string $lesson_id)
    {
        $lesson = Lesson::find($lesson_id);
        if (! $lesson) {
            return $this->error('LESSON_NOT_FOUND', __('api.lesson.not_found'), 404);
        }

        $locale = $request->attributes->get('locale', 'id');

        $materials = $lesson->materials()->orderBy('sequence_order')->get();

        return response()->json([
            'data' => $materials->map(fn (LearningMaterial $m) => [
                'id' => $m->id,
                'lesson_id' => $m->lesson_id,
                'original_name' => $m->original_name,
                'mime_type' => $m->mime_type,
                'file_size' => $m->file_size,
                'sequence_order' => $m->sequence_order,
                'download_url' => route('materials.file', ['id' => $m->id]),
            ]),
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $locale],
        ]);
    }

    /** POST /api/v1/lessons/{lesson_id}/materials — upload materi baru. */
    public function store(Request $request, string $lesson_id)
    {
        $lesson = Lesson::find($lesson_id);
        if (! $lesson) {
            return $this->error('LESSON_NOT_FOUND', __('api.lesson.not_found'), 404);
        }

        $validated = $request->validate([
            'file' => ['required', 'file', 'max:102400'], // max 100MB
            'original_name' => ['sometimes', 'string', 'max:255'],
            'sequence_order' => ['sometimes', 'integer', 'min:0'],
        ]);

        $file = $request->file('file');
        $storageKey = 'materials/' . (string) Str::uuid() . '/' . $file->getClientOriginalName();
        $file->storeAs('public', $storageKey);

        return DB::transaction(function () use ($validated, $lesson_id, $storageKey, $file, $request) {
            $maxOrder = \App\Models\LearningMaterial::where('lesson_id', $lesson_id)->max('sequence_order') ?? 0;

            $material = LearningMaterial::create([
                'id' => (string) Str::uuid(),
                'lesson_id' => $lesson_id,
                'storage_key' => $storageKey,
                'original_name' => $validated['original_name'] ?? $file->getClientOriginalName(),
                'mime_type' => $file->getMimeType(),
                'file_size' => $file->getSize(),
                'sequence_order' => $validated['sequence_order'] > $maxOrder ? $validated['sequence_order'] : $maxOrder + 1,
            ]);

            app(\App\Services\Audit\AuditLogger::class)->record(
                'learning_material', 'material_uploaded', 'learning_material', $material->id, null, [
                    'lesson_id' => $lesson_id,
                    'original_name' => $material->original_name,
                    'mime_type' => $material->mime_type,
                    'file_size' => $material->file_size,
                ]
            );

            return response()->json([
                'data' => $material->fresh(['lesson']),
                'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
            ], 201);
        });
    }

    /** GET /api/v1/materials/{id} — detail materi. */
    public function show(Request $request, string $id)
    {
        $material = LearningMaterial::with('lesson')->find($id);
        if (! $material) {
            return $this->error('MATERIAL_NOT_FOUND', __('api.material.not_found'), 404);
        }

        $locale = $request->attributes->get('locale', 'id');

        return response()->json([
            'data' => [
                'id' => $material->id,
                'lesson_id' => $material->lesson_id,
                'original_name' => $material->original_name,
                'mime_type' => $material->mime_type,
                'file_size' => $material->file_size,
                'sequence_order' => $material->sequence_order,
                'download_url' => route('materials.file', ['id' => $material->id]),
                'created_at' => $material->created_at?->toISOString(),
            ],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $locale],
        ]);
    }

    /** PATCH /api/v1/materials/{id} — update metadata materi. */
    public function update(Request $request, string $id)
    {
        $material = LearningMaterial::find($id);
        if (! $material) {
            return $this->error('MATERIAL_NOT_FOUND', __('api.material.not_found'), 404);
        }

        $validated = $request->validate([
            'original_name' => ['sometimes', 'string', 'max:255'],
            'sequence_order' => ['sometimes', 'integer', 'min:0'],
        ]);

        $old = $material->only(array_keys($validated));
        $material->update($validated);

        app(\App\Services\Audit\AuditLogger::class)->record(
            'learning_material', 'material_updated', 'learning_material', $id, $old, $validated
        );

        return response()->json([
            'data' => $material->fresh(['lesson']),
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** DELETE /api/v1/materials/{id} — hapus materi. */
    public function destroy(Request $request, string $id)
    {
        $material = LearningMaterial::find($id);
        if (! $material) {
            return $this->error('MATERIAL_NOT_FOUND', __('api.material.not_found'), 404);
        }

        if (Storage::disk('public')->exists($material->storage_key)) {
            Storage::disk('public')->delete($material->storage_key);
        }

        $material->delete();

        app(\App\Services\Audit\AuditLogger::class)->record(
            'learning_material', 'material_deleted', 'learning_material', $id, null, null
        );

        return response()->json([
            'data' => ['id' => $id, 'deleted' => true],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** GET /api/v1/materials/{id}/file — signed URL download materi. */
    public function file(string $id)
    {
        $material = LearningMaterial::find($id);
        if (! $material) {
            abort(404, __('api.material.not_found'));
        }

        if (! Storage::disk('public')->exists($material->storage_key)) {
            abort(409, __('api.material.file_missing'));
        }

        $url = \Illuminate\Support\Facades\URL::temporarySignedRoute(
            'materials.file',
            now()->addMinutes(10),
            ['id' => $material->id]
        );

        return response()->json([
            'data' => [
                'url' => $url,
                'original_name' => $material->original_name,
                'mime_type' => $material->mime_type,
                'expires_in' => 600,
            ],
            'meta' => ['timestamp' => now()->toISOString()],
        ]);
    }

    private function error(string $code, string $message, int $status)
    {
        return response()->json([
            'error' => ['code' => $code, 'message' => $message, 'details' => (object) []],
        ], $status);
    }
}
