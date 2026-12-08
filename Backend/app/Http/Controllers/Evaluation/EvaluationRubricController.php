<?php

namespace App\Http\Controllers\Evaluation;

use App\Http\Controllers\Controller;
use App\Models\EvaluationRubric;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class EvaluationRubricController extends Controller
{
    /** GET /api/v1/evaluation-rubrics — daftar rubrik evaluasi. */
    public function index(Request $request)
    {
        $validated = $request->validate([
            'competency_id' => ['nullable', 'uuid'],
            'is_active' => ['nullable', 'boolean'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = EvaluationRubric::with('competency')->orderBy('title_id', 'asc');

        if (! empty($validated['competency_id'])) {
            $query->where('competency_id', $validated['competency_id']);
        }
        if (isset($validated['is_active'])) {
            $query->where('is_active', $validated['is_active']);
        }

        $rubrics = $query->paginate($validated['per_page'] ?? 15);

        return response()->json([
            'data' => $rubrics->items(),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
                'current_page' => $rubrics->currentPage(),
                'per_page' => $rubrics->perPage(),
                'total' => $rubrics->total(),
                'last_page' => $rubrics->lastPage(),
            ],
        ]);
    }

    /** POST /api/v1/evaluation-rubrics — buat rubrik baru. */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'competency_id' => ['required', 'uuid', 'exists:competencies,id'],
            'title_id' => ['required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'criteria_definitions' => ['sometimes', 'nullable', 'array'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $rubric = DB::transaction(function () use ($validated) {
            $rubric = EvaluationRubric::create([
                'id' => (string) Str::uuid(),
                'competency_id' => $validated['competency_id'],
                'title_id' => $validated['title_id'],
                'title_en' => $validated['title_en'] ?? null,
                'criteria_definitions' => $validated['criteria_definitions'] ?? null,
                'is_active' => $validated['is_active'] ?? true,
            ]);

            app(\App\Services\Audit\AuditLogger::class)->record(
                'evaluation_rubric', 'evaluation_rubric_created', 'evaluation_rubric', $rubric->id, null, $validated
            );

            return $rubric;
        });

        return response()->json([
            'data' => $rubric->fresh(['competency']),
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ], 201);
    }

    /** GET /api/v1/evaluation-rubrics/{id} — detail rubrik. */
    public function show(Request $request, string $id)
    {
        $rubric = EvaluationRubric::with('competency')->find($id);
        if (! $rubric) {
            return $this->error('EVALUATION_RUBRIC_NOT_FOUND', __('api.evaluation_rubric.not_found'), 404);
        }

        return response()->json([
            'data' => $rubric,
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** PATCH /api/v1/evaluation-rubrics/{id} — update rubrik. */
    public function update(Request $request, string $id)
    {
        $rubric = EvaluationRubric::find($id);
        if (! $rubric) {
            return $this->error('EVALUATION_RUBRIC_NOT_FOUND', __('api.evaluation_rubric.not_found'), 404);
        }

        $validated = $request->validate([
            'title_id' => ['sometimes', 'string', 'max:255'],
            'title_en' => ['sometimes', 'string', 'max:255'],
            'criteria_definitions' => ['sometimes', 'nullable', 'array'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $old = $rubric->only(array_keys($validated));
        $rubric->update($validated);

        app(\App\Services\Audit\AuditLogger::class)->record(
            'evaluation_rubric', 'evaluation_rubric_updated', 'evaluation_rubric', $id, $old, $validated
        );

        return response()->json([
            'data' => $rubric->fresh(['competency']),
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** DELETE /api/v1/evaluation-rubrics/{id} — hapus rubrik. */
    public function destroy(Request $request, string $id)
    {
        $rubric = EvaluationRubric::find($id);
        if (! $rubric) {
            return $this->error('EVALUATION_RUBRIC_NOT_FOUND', __('api.evaluation_rubric.not_found'), 404);
        }

        $rubric->delete();

        app(\App\Services\Audit\AuditLogger::class)->record(
            'evaluation_rubric', 'evaluation_rubric_deleted', 'evaluation_rubric', $id, null, null
        );

        return response()->json([
            'data' => ['id' => $id, 'deleted' => true],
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
