<?php

namespace App\Http\Controllers\Certification;

use App\Http\Controllers\Controller;
use App\Models\CertificateTemplate;
use App\Services\Audit\AuditLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class CertificateTemplateController extends Controller
{
    /**
     * GET /api/v1/certificate-templates — daftar template sertifikat.
     */
    public function index(Request $request)
    {
        $templates = CertificateTemplate::orderBy('code')->get()->map(function (CertificateTemplate $t) {
            $hasFile = $t->template_storage_key && Storage::disk('local')->exists($t->template_storage_key);

            return array_merge($t->toArray(), [
                'has_file' => $hasFile,
                'preview_url' => $hasFile
                    ? URL::temporarySignedRoute('certificate-templates.file', now()->addMinutes(30), ['id' => $t->id])
                    : null,
            ]);
        });

        return response()->json([
            'data' => $templates,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }

    /**
     * POST /api/v1/certificate-templates — buat template sertifikat (mendukung upload file desain).
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:50', Rule::unique('certificate_templates', 'code')],
            'name' => ['required', 'string', 'max:255'],
            'template_storage_key' => ['required_without:template_file', 'nullable', 'string'],
            'template_file' => ['nullable', 'file', 'mimes:png,jpg,jpeg,webp,pdf', 'max:5120'],
            'validity_months' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $storageKey = $validated['template_storage_key'] ?? '';
        if ($request->hasFile('template_file')) {
            $file = $request->file('template_file');
            $ext = strtolower($file->getClientOriginalExtension() ?: 'png');
            $filename = Str::slug($validated['code']).'-'.Str::random(6).'.'.$ext;
            $storageKey = $file->storeAs('certificate-templates', $filename, 'local');
        }

        $data = [
            'code' => $validated['code'],
            'name' => $validated['name'],
            'template_storage_key' => $storageKey,
            'validity_months' => $validated['validity_months'] ?? null,
            'is_active' => array_key_exists('is_active', $validated)
                ? filter_var($validated['is_active'], FILTER_VALIDATE_BOOLEAN)
                : true,
        ];

        $template = CertificateTemplate::create($data);

        app(AuditLogger::class)->record('certificate', 'template_created', 'certificate_template', $template->id, null, $data);

        return response()->json([
            'data' => $template,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ], 201);
    }

    /**
     * PATCH /api/v1/certificate-templates/{id} — ubah template sertifikat.
     */
    public function update(Request $request, string $id)
    {
        $template = CertificateTemplate::findOrFail($id);

        $validated = $request->validate([
            'code' => ['sometimes', 'string', 'max:50', Rule::unique('certificate_templates', 'code')->ignore($template->id)],
            'name' => ['sometimes', 'string', 'max:255'],
            'template_storage_key' => ['sometimes', 'nullable', 'string'],
            'template_file' => ['nullable', 'file', 'mimes:png,jpg,jpeg,webp,pdf', 'max:5120'],
            'validity_months' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $updateData = collect($validated)->except('template_file')->all();

        if ($request->hasFile('template_file')) {
            $file = $request->file('template_file');
            $ext = strtolower($file->getClientOriginalExtension() ?: 'png');
            $filename = Str::slug($validated['code'] ?? $template->code).'-'.Str::random(6).'.'.$ext;
            $updateData['template_storage_key'] = $file->storeAs('certificate-templates', $filename, 'local');
        }

        $old = $template->only(array_keys($updateData));
        $template->fill($updateData)->save();

        app(AuditLogger::class)->record('certificate', 'template_updated', 'certificate_template', $template->id, $old, $updateData);

        return response()->json([
            'data' => $template,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }

    /**
     * POST /api/v1/certificate-templates/{id}/upload — unggah file desain template sertifikat perusahaan.
     */
    public function uploadDesign(Request $request, string $id)
    {
        $template = CertificateTemplate::findOrFail($id);

        $request->validate([
            'template_file' => ['required', 'file', 'mimes:png,jpg,jpeg,webp,pdf', 'max:5120'],
        ]);

        $file = $request->file('template_file');
        $ext = strtolower($file->getClientOriginalExtension() ?: 'png');
        $filename = Str::slug($template->code).'-'.Str::random(6).'.'.$ext;
        $storageKey = $file->storeAs('certificate-templates', $filename, 'local');

        $oldKey = $template->template_storage_key;
        $template->update(['template_storage_key' => $storageKey]);

        app(AuditLogger::class)->record(
            'certificate',
            'template_design_uploaded',
            'certificate_template',
            $template->id,
            ['template_storage_key' => $oldKey],
            ['template_storage_key' => $storageKey]
        );

        return response()->json([
            'data' => array_merge($template->fresh()->toArray(), [
                'has_file' => true,
                'preview_url' => URL::temporarySignedRoute('certificate-templates.file', now()->addMinutes(30), ['id' => $template->id]),
            ]),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }

    /**
     * GET /api/v1/certificate-templates/{id}/file — stream file desain template (signed URL).
     */
    public function file(string $id)
    {
        $template = CertificateTemplate::findOrFail($id);
        $key = $template->template_storage_key;

        if (! $key || ! Storage::disk('local')->exists($key)) {
            abort(404, 'File desain template tidak ditemukan.');
        }

        return Storage::disk('local')->response($key);
    }

    /**
     * DELETE /api/v1/certificate-templates/{id} — hapus template bila belum dipakai.
     */
    public function destroy(Request $request, string $id)
    {
        $template = CertificateTemplate::findOrFail($id);

        if ($template->certificates()->exists()) {
            abort(409, __('api.certificate_template.in_use'));
        }

        $old = $template->toArray();
        $template->delete();

        app(AuditLogger::class)->record('certificate', 'template_deleted', 'certificate_template', $id, $old, null);

        return response()->json([
            'data' => null,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }
}
