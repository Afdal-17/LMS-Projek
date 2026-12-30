<?php

namespace App\Http\Controllers\Learning;

use App\Http\Controllers\Controller;
use App\Models\LearningMaterial;
use App\Models\Lesson;
use App\Services\Audit\AuditLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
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
            'data' => $materials->map(fn (LearningMaterial $m) => $this->formatMaterial($m)),
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $locale],
        ]);
    }

    /** POST /api/v1/lessons/{lesson_id}/materials — upload berkas atau tautan video/materi baru. */
    public function store(Request $request, string $lesson_id)
    {
        $lesson = Lesson::find($lesson_id);
        if (! $lesson) {
            return $this->error('LESSON_NOT_FOUND', __('api.lesson.not_found'), 404);
        }

        if ($request->hasFile('file') && $request->filled('external_url')) {
            return $this->error(
                'MATERIAL_CONFLICT',
                'Hanya dapat mengunggah satu jenis materi: berkas atau link video, tidak keduanya.',
                422
            );
        }

        if ($lesson->materials()->exists()) {
            return $this->error(
                'MATERIAL_LIMIT_REACHED',
                'Pelajaran ini sudah memiliki materi. Setiap pelajaran hanya dapat memiliki satu berkas atau tautan materi.',
                422
            );
        }

        $validated = $request->validate([
            'file' => ['required_without:external_url', 'nullable', 'file', 'max:102400', 'mimes:pdf,mp4,webm,mov,avi,doc,docx,ppt,pptx,xls,xlsx,txt,png,jpg,jpeg'],
            'external_url' => ['required_without:file', 'nullable', 'url', 'max:2000'],
            'original_name' => ['sometimes', 'nullable', 'string', 'max:255'],
            'duration_seconds' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'sequence_order' => ['sometimes', 'integer', 'min:0'],
        ]);

        $file = $request->file('file');
        $storageKey = null;
        $displayName = $validated['original_name'] ?? null;
        $mimeType = null;
        $fileSize = 0;

        if ($file) {
            $storageKey = 'materials/'.(string) Str::uuid().'/'.$file->getClientOriginalName();
            $file->storeAs('', $storageKey, 'local');
            $displayName = $displayName ?: $file->getClientOriginalName();
            $mimeType = $file->getMimeType();
            $fileSize = $file->getSize();
        } else {
            $displayName = $displayName ?: ($lesson->title ?: 'External Video');
            $mimeType = 'text/uri-list';
        }

        $externalUrl = $validated['external_url'] ?? null;
        $thumbnailUrl = $this->deriveThumbnail($externalUrl);

        return DB::transaction(function () use ($validated, $lesson_id, $storageKey, $displayName, $mimeType, $fileSize, $externalUrl, $thumbnailUrl, $request) {
            $maxOrder = LearningMaterial::where('lesson_id', $lesson_id)->max('sequence_order') ?? 0;
            $seq = ($validated['sequence_order'] ?? 0) > $maxOrder ? (int) $validated['sequence_order'] : $maxOrder + 1;

            $material = LearningMaterial::create([
                'id' => (string) Str::uuid(),
                'lesson_id' => $lesson_id,
                'language_code' => $request->attributes->get('locale', 'id'),
                'file_name' => $displayName,
                'original_name' => $displayName,
                'mime_type' => $mimeType,
                'file_size' => $fileSize,
                'file_size_bytes' => $fileSize,
                'storage_key' => $storageKey,
                'external_url' => $externalUrl,
                'thumbnail_url' => $thumbnailUrl,
                'duration_seconds' => $validated['duration_seconds'] ?? null,
                'sequence_order' => $seq,
            ]);

            app(AuditLogger::class)->record(
                'learning_material', 'material_uploaded', 'learning_material', $material->id, null, [
                    'lesson_id' => $lesson_id,
                    'original_name' => $material->original_name,
                    'mime_type' => $material->mime_type,
                    'external_url' => $material->external_url,
                    'file_size' => $material->file_size,
                ]
            );

            return response()->json([
                'data' => $this->formatMaterial($material),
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
            'data' => $this->formatMaterial($material),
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
            'external_url' => ['sometimes', 'nullable', 'url', 'max:2000'],
            'thumbnail_url' => ['sometimes', 'nullable', 'url', 'max:2000'],
            'duration_seconds' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'sequence_order' => ['sometimes', 'integer', 'min:0'],
        ]);

        if (isset($validated['original_name'])) {
            $validated['file_name'] = $validated['original_name'];
        }

        $old = $material->only(array_keys($validated));
        $material->update($validated);

        app(AuditLogger::class)->record(
            'learning_material', 'material_updated', 'learning_material', $id, $old, $validated
        );

        return response()->json([
            'data' => $this->formatMaterial($material->fresh()),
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

        if ($material->storage_key) {
            foreach (['local', 'public'] as $disk) {
                if (Storage::disk($disk)->exists($material->storage_key)) {
                    Storage::disk($disk)->delete($material->storage_key);
                }
            }
        }

        $material->delete();

        app(AuditLogger::class)->record(
            'learning_material', 'material_deleted', 'learning_material', $id, null, null
        );

        return response()->json([
            'data' => ['id' => $id, 'deleted' => true],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** GET /api/v1/materials/{id}/file — stream berkas materi via signed URL (inline untuk video/PDF). */
    public function file(string $id)
    {
        $material = LearningMaterial::find($id);
        if (! $material || ! $material->storage_key) {
            abort(404, __('api.material.not_found'));
        }

        foreach (['local', 'public'] as $disk) {
            if (Storage::disk($disk)->exists($material->storage_key)) {
                $path = Storage::disk($disk)->path($material->storage_key);
                $mime = $material->mime_type ?: 'application/octet-stream';
                if (str_starts_with($mime, 'video/') || $mime === 'application/pdf') {
                    return response()->file($path, [
                        'Content-Type' => $mime,
                        'Content-Disposition' => 'inline; filename="'.($material->original_name ?? $material->file_name ?? 'file').'"',
                    ]);
                }

                return Storage::disk($disk)->download($material->storage_key, $material->original_name ?? $material->file_name);
            }
        }

        abort(409, __('api.material.file_missing'));
    }

    private function formatMaterial(LearningMaterial $m): array
    {
        $name = $m->original_name ?? $m->file_name;

        return [
            'id' => $m->id,
            'lesson_id' => $m->lesson_id,
            'original_name' => $name,
            'mime_type' => $m->mime_type,
            'file_size' => $m->file_size ?? $m->file_size_bytes,
            'sequence_order' => $m->sequence_order ?? 0,
            'external_url' => $m->external_url,
            'thumbnail_url' => $m->thumbnail_url ?? $this->deriveThumbnail($m->external_url),
            'duration_seconds' => $m->duration_seconds,
            'download_url' => $m->storage_key
                ? URL::temporarySignedRoute('materials.file', now()->addMinutes(30), ['id' => $m->id])
                : null,
            'created_at' => $m->created_at?->toISOString(),
        ];
    }

    private function deriveThumbnail(?string $url): ?string
    {
        if (! $url) {
            return null;
        }
        if (preg_match('/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/', $url, $m)) {
            return "https://img.youtube.com/vi/{$m[1]}/hqdefault.jpg";
        }
        if (preg_match('/vimeo\.com\/(?:video\/)?(\d+)/', $url, $m)) {
            return "https://vumbnail.com/{$m[1]}.jpg";
        }

        return null;
    }

    private function error(string $code, string $message, int $status)
    {
        return response()->json([
            'error' => ['code' => $code, 'message' => $message, 'details' => (object) []],
        ], $status);
    }
}
