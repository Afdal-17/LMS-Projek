<?php

namespace App\Http\Controllers\Competency;

use App\Http\Controllers\Controller;
use App\Models\Competency;
use App\Models\CompetencyLevel;
use App\Support\Localized;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CompetencyLevelController extends Controller
{
    /** GET /api/v1/competencies/{competency_id}/levels — daftar level kompetensi. */
    public function index(Request $request, string $competency_id)
    {
        $competency = Competency::find($competency_id);
        if (! $competency) {
            return $this->error('COMPETENCY_NOT_FOUND', __('api.competency.not_found'), 404);
        }

        $locale = $request->attributes->get('locale', 'id');

        return response()->json([
            'data' => $competency->levels->map(fn (CompetencyLevel $l) => [
                'id' => $l->id,
                'level_number' => $l->level_number,
                'label' => Localized::pick($l, 'label', $locale),
                'label_id' => $l->label_id,
                'label_en' => $l->label_en,
                'criteria_description' => Localized::pick($l, 'criteria_description', $locale),
            ])->values(),
            'meta' => ['timestamp' => now()->toISOString(), 'competency_id' => $competency_id, 'locale' => $locale],
        ]);
    }

    /** POST /api/v1/competencies/{competency_id}/levels — tambah level. */
    public function store(Request $request, string $competency_id)
    {
        $competency = Competency::find($competency_id);
        if (! $competency) {
            return $this->error('COMPETENCY_NOT_FOUND', __('api.competency.not_found'), 404);
        }

        $validated = $request->validate([
            'level_number' => ['required', 'integer', 'min:1', 'unique:competency_levels,level_number,NULL,id,competency_id,' . $competency_id],
            'label_id' => ['required', 'string', 'max:100'],
            'label_en' => ['required', 'string', 'max:100'],
            'criteria_description_id' => ['nullable', 'string'],
            'criteria_description_en' => ['nullable', 'string'],
        ]);

        $level = CompetencyLevel::create([
            'id' => (string) Str::uuid(),
            'competency_id' => $competency_id,
            'level_number' => $validated['level_number'],
            'label_id' => $validated['label_id'],
            'label_en' => $validated['label_en'],
            'criteria_description_id' => $validated['criteria_description_id'] ?? null,
            'criteria_description_en' => $validated['criteria_description_en'] ?? null,
        ]);

        app(\App\Services\Audit\AuditLogger::class)->record(
            'competency_level', 'competency_level_created', 'competency_level', $level->id, null, $validated
        );

        return response()->json([
            'data' => $level,
            'meta' => ['timestamp' => now()->toISOString(), 'competency_id' => $competency_id, 'locale' => $request->attributes->get('locale', 'id')],
        ], 201);
    }

    /** PATCH /api/v1/competencies/{competency_id}/levels/{level_id} — update level. */
    public function update(Request $request, string $competency_id, string $level_id)
    {
        $level = CompetencyLevel::where('competency_id', $competency_id)->where('id', $level_id)->first();
        if (! $level) {
            return $this->error('COMPETENCY_LEVEL_NOT_FOUND', __('api.competency_level.not_found'), 404);
        }

        $validated = $request->validate([
            'level_number' => ['sometimes', 'integer', 'min:1', 'unique:competency_levels,level_number,' . $level_id . ',id,competency_id,' . $competency_id],
            'label_id' => ['sometimes', 'string', 'max:100'],
            'label_en' => ['sometimes', 'string', 'max:100'],
            'criteria_description_id' => ['sometimes', 'nullable', 'string'],
            'criteria_description_en' => ['sometimes', 'nullable', 'string'],
        ]);

        $old = $level->only(array_keys($validated));
        $level->update($validated);

        app(\App\Services\Audit\AuditLogger::class)->record(
            'competency_level', 'competency_level_updated', 'competency_level', $level_id, $old, $validated
        );

        return response()->json([
            'data' => $level->fresh(),
            'meta' => ['timestamp' => now()->toISOString(), 'competency_id' => $competency_id, 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** DELETE /api/v1/competencies/{competency_id}/levels/{level_id} — hapus level. */
    public function destroy(Request $request, string $competency_id, string $level_id)
    {
        $level = CompetencyLevel::where('competency_id', $competency_id)->where('id', $level_id)->first();
        if (! $level) {
            return $this->error('COMPETENCY_LEVEL_NOT_FOUND', __('api.competency_level.not_found'), 404);
        }

        $level->delete();

        app(\App\Services\Audit\AuditLogger::class)->record(
            'competency_level', 'competency_level_deleted', 'competency_level', $level_id, null, null
        );

        return response()->json([
            'data' => ['id' => $level_id, 'deleted' => true],
            'meta' => ['timestamp' => now()->toISOString(), 'competency_id' => $competency_id, 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    private function error(string $code, string $message, int $status)
    {
        return response()->json([
            'error' => ['code' => $code, 'message' => $message, 'details' => (object) []],
        ], $status);
    }
}
