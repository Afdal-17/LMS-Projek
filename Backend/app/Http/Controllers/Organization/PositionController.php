<?php

namespace App\Http\Controllers\Organization;

use App\Http\Controllers\Controller;
use App\Models\Position;
use App\Services\Audit\AuditLogger;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PositionController extends Controller
{
    public function index(Request $request)
    {
        $positions = Position::with('department')->withCount('employees')->orderBy('name')->get();

        return response()->json([
            'data' => $positions,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->header('Accept-Language', 'id'),
            ],
        ]);
    }

    /**
     * POST /api/v1/positions — buat jabatan baru.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'external_hris_id' => ['required', 'string', 'max:100', Rule::unique('positions', 'external_hris_id')],
            'code' => ['nullable', 'string', 'max:50', Rule::unique('positions', 'code')],
            'name' => ['required', 'string', 'max:150'],
            'level' => ['nullable', 'string', 'max:100'],
            'department_id' => ['nullable', 'uuid', 'exists:departments,id'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $position = Position::create($validated);

        app(AuditLogger::class)->record('organization', 'position_created', 'position', $position->id, null, $validated);

        return response()->json([
            'data' => $position->load('department'),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ], 201);
    }

    /**
     * PATCH /api/v1/positions/{id} — ubah jabatan.
     */
    public function update(Request $request, string $id)
    {
        $position = Position::findOrFail($id);

        $validated = $request->validate([
            'external_hris_id' => ['sometimes', 'string', 'max:100', Rule::unique('positions', 'external_hris_id')->ignore($position->id)],
            'code' => ['sometimes', 'nullable', 'string', 'max:50', Rule::unique('positions', 'code')->ignore($position->id)],
            'name' => ['sometimes', 'string', 'max:150'],
            'level' => ['sometimes', 'nullable', 'string', 'max:100'],
            'department_id' => ['sometimes', 'nullable', 'uuid', 'exists:departments,id'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $old = $position->only(array_keys($validated));
        $position->fill($validated)->save();

        app(AuditLogger::class)->record('organization', 'position_updated', 'position', $position->id, $old, $validated);

        return response()->json([
            'data' => $position->load('department'),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }

    /**
     * DELETE /api/v1/positions/{id} — hapus jabatan (ditolak bila masih dipakai).
     */
    public function destroy(Request $request, string $id)
    {
        $position = Position::findOrFail($id);

        if ($position->employees()->exists()) {
            abort(409, __('api.position.in_use'));
        }

        $old = $position->toArray();
        $position->delete();

        app(AuditLogger::class)->record('organization', 'position_deleted', 'position', $id, $old, null);

        return response()->json([
            'data' => null,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }
}
