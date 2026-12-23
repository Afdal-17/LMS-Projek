<?php

namespace App\Http\Controllers\Learning;

use App\Http\Controllers\Controller;
use App\Models\LearningPath;
use App\Models\LearningPathItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class LearningPathItemController extends Controller
{
    /** GET /api/v1/learning-paths/{path_id}/items — daftar item dalam learning path. */
    public function index(Request $request, string $path_id)
    {
        $path = LearningPath::find($path_id);
        if (! $path) {
            return $this->error('LEARNING_PATH_NOT_FOUND', __('api.learning_path.not_found'), 404);
        }

        $items = $path->items()->orderBy('sequence_order')->get();

        return response()->json([
            'data' => $items->map(fn (LearningPathItem $item) => [
                'id' => $item->id,
                'sequence_order' => $item->sequence_order,
                'item_type' => $item->item_type,
                'item_id' => $item->item_id,
                'is_mandatory' => $item->is_mandatory,
                'prerequisite_item_id' => $item->prerequisite_item_id,
            ]),
            'meta' => ['timestamp' => now()->toISOString(), 'learning_path_id' => $path_id],
        ]);
    }

    /** POST /api/v1/learning-paths/{path_id}/items — tambah item ke learning path. */
    public function store(Request $request, string $path_id)
    {
        $path = LearningPath::find($path_id);
        if (! $path) {
            return $this->error('LEARNING_PATH_NOT_FOUND', __('api.learning_path.not_found'), 404);
        }

        $validated = $request->validate([
            'item_type' => ['required', 'in:course,sop,assessment'],
            'item_id' => ['required', 'uuid'],
            'sequence_order' => ['sometimes', 'integer', 'min:0'],
            'is_mandatory' => ['sometimes', 'boolean'],
            'prerequisite_item_id' => ['sometimes', 'nullable', 'uuid'],
        ]);

        return DB::transaction(function () use ($validated, $path_id, $request) {
            $maxOrder = \App\Models\LearningPathItem::where('learning_path_id', $path_id)->max('sequence_order') ?? 0;

            $item = LearningPathItem::create([
                'id' => (string) Str::uuid(),
                'learning_path_id' => $path_id,
                'item_type' => $validated['item_type'],
                'item_id' => $validated['item_id'],
                'sequence_order' => $validated['sequence_order'] > $maxOrder ? $validated['sequence_order'] : $maxOrder + 1,
                'is_mandatory' => $validated['is_mandatory'] ?? true,
                'prerequisite_item_id' => $validated['prerequisite_item_id'] ?? null,
            ]);

            app(\App\Services\Audit\AuditLogger::class)->record(
                'learning_path_item', 'learning_path_item_created', 'learning_path_item', $item->id, null, $validated
            );

            return response()->json([
                'data' => $item->fresh(['learningPath']),
                'meta' => ['timestamp' => now()->toISOString(), 'learning_path_id' => $path_id],
            ], 201);
        });
    }

    /** PATCH /api/v1/learning-paths/{path_id}/items/{item_id} — update item. */
    public function update(Request $request, string $path_id, string $item_id)
    {
        $item = LearningPathItem::where('learning_path_id', $path_id)->where('id', $item_id)->first();
        if (! $item) {
            return $this->error('LEARNING_PATH_ITEM_NOT_FOUND', __('api.learning_path_item.not_found'), 404);
        }

        $validated = $request->validate([
            'item_type' => ['sometimes', 'in:course,sop,assessment'],
            'item_id' => ['sometimes', 'uuid'],
            'sequence_order' => ['sometimes', 'integer', 'min:0'],
            'is_mandatory' => ['sometimes', 'boolean'],
            'prerequisite_item_id' => ['sometimes', 'nullable', 'uuid'],
        ]);

        $old = $item->only(array_keys($validated));
        $item->update($validated);

        app(\App\Services\Audit\AuditLogger::class)->record(
            'learning_path_item', 'learning_path_item_updated', 'learning_path_item', $item_id, $old, $validated
        );

        return response()->json([
            'data' => $item->fresh(['learningPath']),
            'meta' => ['timestamp' => now()->toISOString(), 'learning_path_id' => $path_id],
        ]);
    }

    /** DELETE /api/v1/learning-paths/{path_id}/items/{item_id} — hapus item. */
    public function destroy(Request $request, string $path_id, string $item_id)
    {
        $item = LearningPathItem::where('learning_path_id', $path_id)->where('id', $item_id)->first();
        if (! $item) {
            return $this->error('LEARNING_PATH_ITEM_NOT_FOUND', __('api.learning_path_item.not_found'), 404);
        }

        $item->delete();

        app(\App\Services\Audit\AuditLogger::class)->record(
            'learning_path_item', 'learning_path_item_deleted', 'learning_path_item', $item_id, null, null
        );

        return response()->json([
            'data' => ['id' => $item_id, 'deleted' => true],
            'meta' => ['timestamp' => now()->toISOString(), 'learning_path_id' => $path_id],
        ]);
    }

    private function error(string $code, string $message, int $status)
    {
        return response()->json([
            'error' => ['code' => $code, 'message' => $message, 'details' => (object) []],
        ], $status);
    }
}
