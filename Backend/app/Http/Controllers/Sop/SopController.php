<?php

namespace App\Http\Controllers\Sop;

use App\Http\Controllers\Controller;
use App\Models\Sop;
use App\Models\SopCategory;
use App\Models\SopVersion;
use App\Services\Audit\AuditLogger;
use App\Services\Sop\SopWorkflowService;
use App\Support\Localized;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;

class SopController extends Controller
{
    public function __construct(private SopWorkflowService $service) {}

    /**
     * GET /api/v1/sops — katalog SOP (semua user dengan sop.view).
     */
    public function index(Request $request)
    {
        $validated = $request->validate([
            'status' => ['nullable', 'in:draft,active,archived'],
            'category' => ['nullable', 'string', 'max:50'],
            'q' => ['nullable', 'string', 'max:100'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $canManage = $this->canManageSop($request);

        $query = Sop::with(['category', 'owner:id,full_name'])
            ->withCount('versions')
            ->orderBy('sop_code');

        if (! $canManage) {
            $query->where('status', 'active')
                ->whereHas('versions', fn ($q) => $q->where('status', 'published'));
        } elseif (! empty($validated['status'])) {
            $query->where('status', $validated['status']);
        }

        if (! empty($validated['category'])) {
            $query->where('category_id', $validated['category']);
        }

        if (! empty($validated['q'])) {
            $term = '%'.$validated['q'].'%';
            $query->where(fn ($q) => $q->where('sop_code', 'like', $term)
                ->orWhere('title_id', 'like', $term)
                ->orWhere('title_en', 'like', $term));
        }

        $sops = $query->paginate($validated['per_page'] ?? 20);
        $locale = $request->attributes->get('locale', 'id');

        $sops->getCollection()->transform(function (Sop $sop) use ($locale, $canManage) {
            $versionQuery = $sop->versions()->orderByDesc('version_number');
            if (! $canManage) {
                $versionQuery->where('status', 'published');
            }
            $current = $versionQuery->first();

            return [
                'id' => $sop->id,
                'sop_code' => $sop->sop_code,
                'title' => $locale === 'en' ? $sop->title_en : $sop->title_id,
                'category' => [
                    'code' => $sop->category?->code,
                    'name' => $sop->category ? (($locale === 'en' ? $sop->category->name_en : $sop->category->name_id)) : null,
                    'risk_level' => $sop->category?->risk_level,
                ],
                'status' => $sop->status,
                'is_mandatory' => $sop->is_mandatory,
                'requires_assessment' => $sop->requires_assessment,
                'versions_count' => $sop->versions_count,
                'current_version' => $current
                    ? [
                        'id' => $current->id,
                        'version_number' => $current->version_number,
                        'status' => $current->status,
                        'effective_date' => $current->effective_date?->toDateString(),
                    ]
                    : null,
            ];
        });

        return response()->json([
            'data' => $sops->items(),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $locale,
                'current_page' => $sops->currentPage(),
                'per_page' => $sops->perPage(),
                'total' => $sops->total(),
                'last_page' => $sops->lastPage(),
            ],
        ]);
    }

    /**
     * GET /api/v1/sop-categories — daftar kategori SOP (filter + form).
     */
    public function categories(Request $request)
    {
        $locale = $request->attributes->get('locale', 'id');
        $categories = SopCategory::withCount('sops')->orderBy('code')->get();

        return response()->json([
            'data' => $categories->map(fn (SopCategory $category) => [
                'code' => $category->code,
                'name' => $locale === 'en' ? $category->name_en : $category->name_id,
                'name_id' => $category->name_id,
                'name_en' => $category->name_en,
                'risk_level' => $category->risk_level,
                'sops_count' => $category->sops_count,
            ]),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $locale,
            ],
        ]);
    }

    /**
     * GET /api/v1/sops/{id} — detail + riwayat versi + target.
     */
    public function show(Request $request, string $id)
    {
        $sop = Sop::with([
            'category',
            'owner:id,full_name,work_email',
            'versions' => fn ($q) => $q->orderByDesc('version_number'),
            'versions.targets',
            'versions.approvals.approver:id,email',
        ])->find($id);

        if (! $sop) {
            return $this->error('SOP_NOT_FOUND', __('api.sop.not_found'), 404);
        }

        $canManage = $this->canManageSop($request);
        if (! $canManage && $sop->status !== 'active') {
            return $this->error('SOP_NOT_FOUND', __('api.sop.not_found'), 404);
        }

        $versions = $canManage
            ? $sop->versions
            : $sop->versions->where('status', 'published')->values();

        $locale = $request->attributes->get('locale', 'id');

        return response()->json([
            'data' => [
                'id' => $sop->id,
                'sop_code' => $sop->sop_code,
                'title_id' => $sop->title_id,
                'title_en' => $sop->title_en,
                'title' => Localized::pick($sop, 'title'),
                'category' => [
                    'code' => $sop->category?->code,
                    'name_id' => $sop->category?->name_id,
                    'name_en' => $sop->category?->name_en,
                    'risk_level' => $sop->category?->risk_level,
                ],
                'owner' => $sop->owner?->only(['id', 'full_name', 'work_email']),
                'status' => $sop->status,
                'is_mandatory' => $sop->is_mandatory,
                'requires_assessment' => $sop->requires_assessment,
                'linked_assessment_id' => $sop->linked_assessment_id,
                'versions' => $versions->map(fn (SopVersion $v) => $this->versionPayload($v)),
                'created_at' => $sop->created_at?->toISOString(),
                'updated_at' => $sop->updated_at?->toISOString(),
            ],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $locale],
        ]);
    }

    /**
     * POST /api/v1/sops — buat SOP + versi 1.0 (multipart/form-data).
     */
    public function store(Request $request)
    {
        $validated = $this->validatePayload($request, true);

        $sop = $this->service->createSop($validated, $request->file('file'), $request->user());

        $requestedStatus = $request->input('status');
        if (in_array($requestedStatus, ['active', 'published'], true)) {
            $version = $sop->versions->first();
            if ($version) {
                $this->service->publish($version, $request->user(), true);
                $sop->refresh()->load('versions.targets');
            }
        }

        return response()->json([
            'data' => [
                'id' => $sop->id,
                'sop_code' => $sop->sop_code,
                'status' => $sop->status,
                'versions' => $sop->versions->map(fn (SopVersion $v) => $this->versionPayload($v)),
            ],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ], 201);
    }

    /**
     * PATCH /api/v1/sops/{id} — metadata SOP (bukan isi versi published).
     */
    public function update(Request $request, string $id)
    {
        $sop = Sop::find($id);
        if (! $sop) {
            return $this->error('SOP_NOT_FOUND', __('api.sop.not_found'), 404);
        }

        $validated = $request->validate([
            'title_id' => ['sometimes', 'string', 'max:255'],
            'title_en' => ['sometimes', 'string', 'max:255'],
            'category_code' => ['sometimes', 'string', 'exists:sop_categories,code'],
            'owner_employee_id' => ['sometimes', 'uuid', 'exists:employees,id'],
            'is_mandatory' => ['sometimes', 'boolean'],
            'requires_assessment' => ['sometimes', 'boolean'],
            'linked_assessment_id' => ['sometimes', 'nullable', 'uuid', 'exists:assessments,id'],
            'status' => ['sometimes', 'in:draft,active,archived'],
        ]);

        if (isset($validated['category_code'])) {
            $validated['category_id'] = $validated['category_code'];
            unset($validated['category_code']);
        }

        $newStatus = $validated['status'] ?? null;
        unset($validated['status']);

        $old = $sop->only([...array_keys($validated), 'status']);
        if ($validated !== []) {
            $sop->update($validated);
        }

        if ($newStatus && $newStatus !== $sop->status) {
            if ($newStatus === 'active') {
                $latest = $sop->versions()->orderByDesc('version_number')->first();
                if ($latest && $latest->status !== 'published') {
                    $this->service->publish($latest, $request->user(), true);
                } else {
                    $sop->update(['status' => 'active']);
                }
            } elseif ($newStatus === 'archived') {
                $this->service->archive($sop, $request->user());
            } else {
                $sop->update(['status' => $newStatus]);
            }
        }

        app(AuditLogger::class)->record('sop', 'sop_updated', 'sop', $sop->id, $old, [...$validated, 'status' => $sop->fresh()->status]);

        return response()->json([
            'data' => $sop->fresh(['category']),
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /**
     * POST /api/v1/sops/{id}/versions — versi baru (draft).
     */
    public function storeVersion(Request $request, string $id)
    {
        $sop = Sop::find($id);
        if (! $sop) {
            return $this->error('SOP_NOT_FOUND', __('api.sop.not_found'), 404);
        }

        $validated = $this->validatePayload($request, false);
        $version = $this->service->createVersion($sop, $validated, $request->file('file'), $request->user());

        return response()->json([
            'data' => $this->versionPayload($version),
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ], 201);
    }

    public function submit(Request $request, string $id, string $versionId)
    {
        $version = $this->versionOrFail($id, $versionId);
        $version = $this->service->submit($version, $request->user());

        return response()->json([
            'data' => ['id' => $version->id, 'status' => $version->status],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    public function approve(Request $request, string $id, string $versionId)
    {
        $validated = $request->validate([
            'decision' => ['nullable', 'in:approved,rejected'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $version = $this->versionOrFail($id, $versionId);
        $version = $this->service->approve(
            $version,
            $request->user(),
            $validated['notes'] ?? null,
            $validated['decision'] ?? 'approved',
        );

        return response()->json([
            'data' => [
                'id' => $version->id,
                'status' => $version->status,
                'approvals' => $version->approvals->map(fn ($a) => [
                    'approver_user_id' => $a->approver_user_id,
                    'step_order' => $a->step_order,
                    'decision' => $a->decision,
                    'notes' => $a->notes,
                    'decided_at' => $a->decided_at?->toISOString(),
                ]),
            ],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    public function publish(Request $request, string $id, string $versionId)
    {
        $version = $this->versionOrFail($id, $versionId);
        $version = $this->service->publish($version, $request->user());

        return response()->json([
            'data' => $this->versionPayload($version),
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    public function archive(Request $request, string $id)
    {
        $sop = Sop::find($id);
        if (! $sop) {
            return $this->error('SOP_NOT_FOUND', __('api.sop.not_found'), 404);
        }

        $sop = $this->service->archive($sop, $request->user());

        return response()->json([
            'data' => ['id' => $sop->id, 'status' => $sop->status],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /**
     * GET /api/v1/sops/{id}/compliance
     */
    public function compliance(Request $request, string $id)
    {
        $sop = Sop::find($id);
        if (! $sop) {
            return $this->error('SOP_NOT_FOUND', __('api.sop.not_found'), 404);
        }

        return response()->json([
            'data' => $this->service->compliance($sop),
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /**
     * GET /api/v1/sops/{id}/versions/{versionId}/download — signed URL 5 menit.
     */
    public function download(Request $request, string $id, string $versionId)
    {
        $version = $this->versionOrFail($id, $versionId);

        if (! $this->canManageSop($request) && $version->status !== 'published') {
            abort(403, __('api.forbidden'));
        }

        if (! Storage::disk('local')->exists($version->file_storage_key)) {
            abort(409, __('api.sop.file_missing'));
        }

        $url = URL::temporarySignedRoute('sops.file', now()->addMinutes(5), [
            'id' => $version->sop_id,
            'versionId' => $version->id,
        ]);

        $downloadUrl = URL::temporarySignedRoute('sops.file', now()->addMinutes(5), [
            'id' => $version->sop_id,
            'versionId' => $version->id,
            'download' => 1,
        ]);

        return response()->json([
            'data' => [
                'url' => $url,
                'download_url' => $downloadUrl,
                'file_checksum' => $version->file_checksum,
                'version_number' => $version->version_number,
                'expires_in' => 300,
            ],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /**
     * GET /api/v1/sops/{id}/versions/{versionId}/file — signature-protected.
     */
    public function file(Request $request, string $id, string $versionId)
    {
        abort_unless($request->hasValidSignature(), 403, __('api.forbidden'));

        $version = SopVersion::with('sop')->where('sop_id', $id)->find($versionId);
        if (! $version || ! Storage::disk('local')->exists($version->file_storage_key)) {
            abort(404, __('api.sop.file_missing'));
        }

        $filename = "{$version->sop->sop_code}-v{$version->version_number}.pdf";

        if ($request->boolean('download')) {
            return Storage::disk('local')->download($version->file_storage_key, $filename);
        }

        return response()->file(Storage::disk('local')->path($version->file_storage_key), [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => "inline; filename=\"{$filename}\"",
        ]);
    }

    private function canManageSop(Request $request): bool
    {
        $user = $request->user();
        if (! $user) {
            return false;
        }

        return $user->roles()
            ->whereHas('permissions', fn ($q) => $q->where('code', 'sop.manage'))
            ->exists();
    }

    private function validatePayload(Request $request, bool $creating): array
    {
        $rules = [
            'title_id' => [$creating ? 'required' : 'sometimes', 'string', 'max:255'],
            'title_en' => [$creating ? 'required' : 'sometimes', 'string', 'max:255'],
            'category_code' => [$creating ? 'required' : 'sometimes', 'string', 'exists:sop_categories,code'],
            'owner_employee_id' => ['nullable', 'uuid', 'exists:employees,id'],
            'is_mandatory' => ['sometimes', 'boolean'],
            'requires_assessment' => ['sometimes', 'boolean'],
            'linked_assessment_id' => ['nullable', 'uuid', 'exists:assessments,id'],
            'effective_date' => ['required', 'date'],
            'review_due_date' => ['nullable', 'date', 'after:effective_date'],
            'change_summary' => ['nullable', 'string', 'max:2000'],
            'status' => ['sometimes', 'in:draft,active,published'],
            'file' => ['required', 'file', 'mimes:pdf', 'max:10240'],
            'targets' => [$creating ? 'required' : 'sometimes', 'array', 'min:1'],
            'targets.*.target_type' => ['required_with:targets', 'in:all,department,position,employee'],
            'targets.*.target_id' => ['nullable', 'uuid'],
            'targets.*.due_days_after_assign' => ['nullable', 'integer', 'min:1', 'max:365'],
        ];

        if ($creating) {
            $rules['sop_code'] = ['required', 'string', 'max:50', 'unique:sops,sop_code'];
        }

        return $request->validate($rules);
    }

    private function versionOrFail(string $sopId, string $versionId): SopVersion
    {
        $version = SopVersion::with('sop')->where('sop_id', $sopId)->find($versionId);

        if (! $version) {
            abort(404, __('api.sop.version_not_found'));
        }

        return $version;
    }

    private function versionPayload(SopVersion $version): array
    {
        return [
            'id' => $version->id,
            'version_number' => $version->version_number,
            'status' => $version->status,
            'effective_date' => $version->effective_date?->toDateString(),
            'review_due_date' => $version->review_due_date?->toDateString(),
            'change_summary' => $version->change_summary,
            'file_checksum' => $version->file_checksum,
            'published_at' => $version->published_at?->toISOString(),
            'targets' => $version->targets->map(fn ($t) => [
                'target_type' => $t->target_type,
                'target_id' => $t->target_id,
                'due_days_after_assign' => $t->due_days_after_assign,
            ]),
            'acknowledged_count' => $version->acknowledgements()->count(),
            'approvals' => $version->relationLoaded('approvals')
                ? $version->approvals->map(fn ($a) => [
                    'step_order' => $a->step_order,
                    'decision' => $a->decision,
                    'notes' => $a->notes,
                    'decided_at' => $a->decided_at?->toISOString(),
                    'approver' => $a->approver?->only(['id', 'name']),
                ])
                : [],
        ];
    }

    private function error(string $code, string $message, int $status)
    {
        return response()->json([
            'error' => ['code' => $code, 'message' => $message, 'details' => (object) []],
        ], $status);
    }
}
