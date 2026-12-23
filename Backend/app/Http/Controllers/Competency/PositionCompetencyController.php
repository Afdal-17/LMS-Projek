<?php

namespace App\Http\Controllers\Competency;

use App\Http\Controllers\Controller;
use App\Models\Position;
use App\Models\PositionCompetency;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PositionCompetencyController extends Controller
{
    /** GET /api/v1/positions/{position_id}/competencies — kompetensi yang dipersyaratkan posisi. */
    public function index(Request $request, string $position_id)
    {
        $position = Position::find($position_id);
        if (! $position) {
            return $this->error('POSITION_NOT_FOUND', __('api.position.not_found'), 404);
        }

        $requirements = PositionCompetency::where('position_id', $position_id)
            ->with(['competency', 'requiredLevel', 'recommendedLearningPath'])
            ->get();

        return response()->json([
            'data' => $requirements->map(fn (PositionCompetency $pc) => [
                'id' => $pc->id,
                'position_id' => $pc->position_id,
                'competency_id' => $pc->competency_id,
                'competency_code' => $pc->competency?->code,
                'competency_name_id' => $pc->competency?->name_id,
                'competency_name_en' => $pc->competency?->name_en,
                'required_level_id' => $pc->required_level_id,
                'required_level_number' => $pc->requiredLevel?->level_number,
                'recommended_learning_path_id' => $pc->recommended_learning_path_id,
            ])->values(),
            'meta' => ['timestamp' => now()->toISOString(), 'position_id' => $position_id, 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** POST /api/v1/positions/{position_id}/competencies — tambah syarat kompetensi posisi. */
    public function store(Request $request, string $position_id)
    {
        $position = Position::find($position_id);
        if (! $position) {
            return $this->error('POSITION_NOT_FOUND', __('api.position.not_found'), 404);
        }

        $validated = $request->validate([
            'competency_id' => ['required', 'uuid', 'exists:competencies,id'],
            'required_level_id' => ['required', 'uuid', 'exists:competency_levels,id'],
            'recommended_learning_path_id' => ['sometimes', 'nullable', 'uuid', 'exists:learning_paths,id'],
        ]);

        $exists = PositionCompetency::where('position_id', $position_id)
            ->where('competency_id', $validated['competency_id'])->exists();
        if ($exists) {
            return $this->error('POSITION_COMPETENCY_EXISTS', __('api.position_competency.exists'), 409);
        }

        $pc = DB::transaction(function () use ($validated, $position_id, $request) {
            $pc = PositionCompetency::create([
                'id' => (string) Str::uuid(),
                'position_id' => $position_id,
                'competency_id' => $validated['competency_id'],
                'required_level_id' => $validated['required_level_id'],
                'recommended_learning_path_id' => $validated['recommended_learning_path_id'] ?? null,
            ]);

            app(\App\Services\Audit\AuditLogger::class)->record(
                'position_competency', 'position_competency_created', 'position_competency', $pc->id, null, $validated
            );

            return $pc;
        });

        return response()->json([
            'data' => $pc->fresh(['competency', 'requiredLevel']),
            'meta' => ['timestamp' => now()->toISOString(), 'position_id' => $position_id, 'locale' => $request->attributes->get('locale', 'id')],
        ], 201);
    }

    /** PATCH /api/v1/positions/{position_id}/competencies/{id} — update syarat kompetensi. */
    public function update(Request $request, string $position_id, string $id)
    {
        $pc = PositionCompetency::where('position_id', $position_id)->where('id', $id)->first();
        if (! $pc) {
            return $this->error('POSITION_COMPETENCY_NOT_FOUND', __('api.position_competency.not_found'), 404);
        }

        $validated = $request->validate([
            'required_level_id' => ['sometimes', 'uuid', 'exists:competency_levels,id'],
            'recommended_learning_path_id' => ['sometimes', 'nullable', 'uuid', 'exists:learning_paths,id'],
        ]);

        $old = $pc->only(array_keys($validated));
        $pc->update($validated);

        app(\App\Services\Audit\AuditLogger::class)->record(
            'position_competency', 'position_competency_updated', 'position_competency', $id, $old, $validated
        );

        return response()->json([
            'data' => $pc->fresh(['competency', 'requiredLevel']),
            'meta' => ['timestamp' => now()->toISOString(), 'position_id' => $position_id, 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** DELETE /api/v1/positions/{position_id}/competencies/{id} — hapus syarat kompetensi. */
    public function destroy(Request $request, string $position_id, string $id)
    {
        $pc = PositionCompetency::where('position_id', $position_id)->where('id', $id)->first();
        if (! $pc) {
            return $this->error('POSITION_COMPETENCY_NOT_FOUND', __('api.position_competency.not_found'), 404);
        }

        $pc->delete();

        app(\App\Services\Audit\AuditLogger::class)->record(
            'position_competency', 'position_competency_deleted', 'position_competency', $id, null, null
        );

        return response()->json([
            'data' => ['id' => $id, 'deleted' => true],
            'meta' => ['timestamp' => now()->toISOString(), 'position_id' => $position_id, 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    private function error(string $code, string $message, int $status)
    {
        return response()->json([
            'error' => ['code' => $code, 'message' => $message, 'details' => (object) []],
        ], $status);
    }
}
