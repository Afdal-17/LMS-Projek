<?php

namespace App\Http\Controllers\Competency;

use App\Http\Controllers\Controller;
use App\Models\Competency;
use App\Models\CompetencyLevel;
use App\Support\Localized;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CompetencyController extends Controller
{
    /** GET /api/v1/competencies — daftar kompetensi. */
    public function index(Request $request)
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
            'with_levels' => ['nullable', 'boolean'],
        ]);

        $locale = $request->attributes->get('locale', 'id');

        $query = Competency::query()->orderBy('code', 'asc');

        if (! empty($validated['q'])) {
            $term = '%' . $validated['q'] . '%';
            $query->where(fn ($q) => $q
                ->where('code', 'like', $term)
                ->orWhere('name_id', 'like', $term)
                ->orWhere('name_en', 'like', $term));
        }

        if (! empty($validated['with_levels'])) {
            $query->with('levels');
        }

        $competencies = $query->paginate($validated['per_page'] ?? 15);

        $competencies->getCollection()->transform(fn (Competency $c) => [
            'id' => $c->id,
            'code' => $c->code,
            'name' => Localized::pick($c, 'name', $locale),
            'name_id' => $c->name_id,
            'name_en' => $c->name_en,
            'description' => Localized::pick($c, 'description', $locale),
            'levels' => $c->relationLoaded('levels')
                ? $c->levels->map(fn (CompetencyLevel $l) => $this->levelPayload($l, $locale))->values()
                : null,
            'created_at' => $c->created_at?->toISOString(),
        ]);

        return response()->json([
            'data' => $competencies->items(),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $locale,
                'current_page' => $competencies->currentPage(),
                'per_page' => $competencies->perPage(),
                'total' => $competencies->total(),
                'last_page' => $competencies->lastPage(),
            ],
        ]);
    }

    /** GET /api/v1/competencies/{id} — detail kompetensi + level. */
    public function show(Request $request, string $id)
    {
        $competency = Competency::with('levels')->find($id);
        if (! $competency) {
            return $this->error('COMPETENCY_NOT_FOUND', __('api.competency.not_found'), 404);
        }

        $locale = $request->attributes->get('locale', 'id');

        return response()->json([
            'data' => [
                'id' => $competency->id,
                'code' => $competency->code,
                'name' => Localized::pick($competency, 'name', $locale),
                'name_id' => $competency->name_id,
                'name_en' => $competency->name_en,
                'description' => Localized::pick($competency, 'description', $locale),
                'levels' => $competency->levels->map(fn (CompetencyLevel $l) => $this->levelPayload($l, $locale))->values(),
                'created_at' => $competency->created_at?->toISOString(),
                'updated_at' => $competency->updated_at?->toISOString(),
            ],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $locale],
        ]);
    }

    /** POST /api/v1/competencies — buat kompetensi (+ level opsional). */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:50', 'unique:competencies,code'],
            'name_id' => ['required', 'string', 'max:255'],
            'name_en' => ['required', 'string', 'max:255'],
            'description_id' => ['nullable', 'string'],
            'description_en' => ['nullable', 'string'],
            'levels' => ['sometimes', 'array'],
            'levels.*.level_number' => ['required_with:levels', 'integer', 'min:1'],
            'levels.*.label_id' => ['required_with:levels', 'string', 'max:100'],
            'levels.*.label_en' => ['required_with:levels', 'string', 'max:100'],
            'levels.*.criteria_description_id' => ['nullable', 'string'],
            'levels.*.criteria_description_en' => ['nullable', 'string'],
        ]);

        return DB::transaction(function () use ($validated, $request) {
            $competency = Competency::create([
                'id' => (string) Str::uuid(),
                'code' => $validated['code'],
                'name_id' => $validated['name_id'],
                'name_en' => $validated['name_en'],
                'description_id' => $validated['description_id'] ?? null,
                'description_en' => $validated['description_en'] ?? null,
            ]);

            if (! empty($validated['levels'])) {
                foreach ($validated['levels'] as $level) {
                    CompetencyLevel::create([
                        'id' => (string) Str::uuid(),
                        'competency_id' => $competency->id,
                        'level_number' => $level['level_number'],
                        'label_id' => $level['label_id'],
                        'label_en' => $level['label_en'],
                        'criteria_description_id' => $level['criteria_description_id'] ?? null,
                        'criteria_description_en' => $level['criteria_description_en'] ?? null,
                    ]);
                }
            }

            app(\App\Services\Audit\AuditLogger::class)->record(
                'competency', 'competency_created', 'competency', $competency->id, null, $validated
            );

            return response()->json([
                'data' => $competency->fresh('levels'),
                'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
            ], 201);
        });
    }

    /** PATCH /api/v1/competencies/{id} — update kompetensi. */
    public function update(Request $request, string $id)
    {
        $competency = Competency::find($id);
        if (! $competency) {
            return $this->error('COMPETENCY_NOT_FOUND', __('api.competency.not_found'), 404);
        }

        $validated = $request->validate([
            'name_id' => ['sometimes', 'string', 'max:255'],
            'name_en' => ['sometimes', 'string', 'max:255'],
            'description_id' => ['sometimes', 'nullable', 'string'],
            'description_en' => ['sometimes', 'nullable', 'string'],
        ]);

        $old = $competency->only(array_keys($validated));
        $competency->update($validated);

        app(\App\Services\Audit\AuditLogger::class)->record(
            'competency', 'competency_updated', 'competency', $id, $old, $validated
        );

        return response()->json([
            'data' => $competency->fresh('levels'),
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** DELETE /api/v1/competencies/{id} — hapus kompetensi. */
    public function destroy(Request $request, string $id)
    {
        $competency = Competency::find($id);
        if (! $competency) {
            return $this->error('COMPETENCY_NOT_FOUND', __('api.competency.not_found'), 404);
        }

        $competency->delete();

        app(\App\Services\Audit\AuditLogger::class)->record(
            'competency', 'competency_deleted', 'competency', $id, null, null
        );

        return response()->json([
            'data' => ['id' => $id, 'deleted' => true],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    private function levelPayload(CompetencyLevel $l, string $locale): array
    {
        return [
            'id' => $l->id,
            'level_number' => $l->level_number,
            'label' => Localized::pick($l, 'label', $locale),
            'label_id' => $l->label_id,
            'label_en' => $l->label_en,
            'criteria_description' => Localized::pick($l, 'criteria_description', $locale),
        ];
    }

    private function error(string $code, string $message, int $status)
    {
        return response()->json([
            'error' => ['code' => $code, 'message' => $message, 'details' => (object) []],
        ], $status);
    }
}
