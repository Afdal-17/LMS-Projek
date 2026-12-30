<?php

namespace App\Http\Controllers\Hris;

use App\Http\Controllers\Controller;
use App\Models\HrisFieldMapping;
use App\Services\Audit\AuditLogger;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class HrisFieldMappingController extends Controller
{
    /**
     * GET /api/v1/hris/field-mappings — daftar pemetaan field HRIS → LMS.
     */
    public function index(Request $request)
    {
        $mappings = HrisFieldMapping::orderBy('hris_field')->get();

        return response()->json([
            'data' => $mappings,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }

    /**
     * POST /api/v1/hris/field-mappings — tambah pemetaan field.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'hris_field' => ['required', 'string', 'max:100', Rule::unique('hris_field_mappings', 'hris_field')],
            'lms_entity' => ['required', 'string', 'max:100'],
            'lms_field' => ['required', 'string', 'max:100'],
            'is_required' => ['nullable', 'boolean'],
            'transform_rule' => ['nullable', 'string'],
        ]);

        $mapping = HrisFieldMapping::create($validated);

        app(AuditLogger::class)->record('system', 'hris_mapping_created', 'hris_field_mapping', $mapping->id, null, $validated);

        return response()->json([
            'data' => $mapping,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ], 201);
    }

    /**
     * PATCH /api/v1/hris/field-mappings/{id} — ubah pemetaan field.
     */
    public function update(Request $request, string $id)
    {
        $mapping = HrisFieldMapping::findOrFail($id);

        $validated = $request->validate([
            'hris_field' => ['sometimes', 'string', 'max:100', Rule::unique('hris_field_mappings', 'hris_field')->ignore($mapping->id)],
            'lms_entity' => ['sometimes', 'string', 'max:100'],
            'lms_field' => ['sometimes', 'string', 'max:100'],
            'is_required' => ['sometimes', 'boolean'],
            'transform_rule' => ['sometimes', 'nullable', 'string'],
        ]);

        $old = $mapping->only(array_keys($validated));
        $mapping->fill($validated)->save();

        app(AuditLogger::class)->record('system', 'hris_mapping_updated', 'hris_field_mapping', $mapping->id, $old, $validated);

        return response()->json([
            'data' => $mapping,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }

    /**
     * DELETE /api/v1/hris/field-mappings/{id} — hapus pemetaan field.
     */
    public function destroy(Request $request, string $id)
    {
        $mapping = HrisFieldMapping::findOrFail($id);
        $old = $mapping->toArray();
        $mapping->delete();

        app(AuditLogger::class)->record('system', 'hris_mapping_deleted', 'hris_field_mapping', $id, $old, null);

        return response()->json([
            'data' => null,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }
}
