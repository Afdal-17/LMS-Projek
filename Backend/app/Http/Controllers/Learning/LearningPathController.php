<?php

namespace App\Http\Controllers\Learning;

use App\Http\Controllers\Controller;
use App\Models\LearningPath;
use App\Models\LearningPathItem;
use App\Services\Audit\AuditLogger;
use App\Support\Localized;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class LearningPathController extends Controller
{
    /** GET /api/v1/learning-paths — daftar learning path. */
    public function index(Request $request)
    {
        $validated = $request->validate([
            'is_active' => ['nullable', 'boolean'],
            'is_mandatory' => ['nullable', 'boolean'],
            'q' => ['nullable', 'string', 'max:100'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $locale = $request->attributes->get('locale', 'id');

        $query = LearningPath::with(['targetDepartment', 'targetPosition'])
            ->orderBy('created_at', 'desc');

        $user = $request->user();
        $canManage = $user && $user->roles()->whereIn('code', ['superadmin', 'hr', 'manager'])->exists();
        if (! $canManage && $user) {
            $employee = $user->employee()->first();
            $query->where(function ($q) use ($employee) {
                $q->where('target_rule_type', 'all')
                    ->orWhereNull('target_rule_type');
                if ($employee) {
                    if ($employee->department_id) {
                        $q->orWhere('target_department_id', $employee->department_id);
                    }
                    if ($employee->position_id) {
                        $q->orWhere('target_position_id', $employee->position_id);
                    }
                    $q->orWhereHas('assignments', fn ($aq) => $aq->where('employee_id', $employee->id));
                }
            });
        }

        if (isset($validated['is_active'])) {
            $query->where('is_active', $validated['is_active']);
        }

        if (isset($validated['is_mandatory'])) {
            $query->where('is_mandatory', filter_var($validated['is_mandatory'], FILTER_VALIDATE_BOOLEAN));
        }

        if (! empty($validated['q'])) {
            $term = '%'.$validated['q'].'%';
            $query->where(fn ($q) => $q
                ->where('code', 'like', $term)
                ->orWhere('title_id', 'like', $term)
                ->orWhere('title_en', 'like', $term));
        }

        $paths = $query->paginate($validated['per_page'] ?? 15);

        $paths->getCollection()->transform(fn (LearningPath $path) => [
            'id' => $path->id,
            'code' => $path->code,
            'title' => Localized::pick($path, 'title', $locale),
            'title_id' => $path->title_id,
            'title_en' => $path->title_en,
            'description' => Localized::pick($path, 'description', $locale),
            'target_rule_type' => $path->target_rule_type,
            'target_department_id' => $path->target_department_id,
            'target_department_name' => $path->targetDepartment ? Localized::pick($path->targetDepartment, 'name', $locale) : null,
            'target_position_id' => $path->target_position_id,
            'target_position_name' => $path->targetPosition ? Localized::pick($path->targetPosition, 'name', $locale) : null,
            'default_due_days' => $path->default_due_days,
            'renewal_interval_months' => $path->renewal_interval_months,
            'is_mandatory' => $path->is_mandatory,
            'is_active' => $path->is_active,
            'items_count' => $path->items()->count(),
            'assignments_count' => $path->assignments()->count(),
            'created_at' => $path->created_at?->toISOString(),
        ]);

        return response()->json([
            'data' => $paths->items(),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $locale,
                'current_page' => $paths->currentPage(),
                'per_page' => $paths->perPage(),
                'total' => $paths->total(),
                'last_page' => $paths->lastPage(),
            ],
        ]);
    }

    /** GET /api/v1/learning-paths/{id} — detail learning path dengan items. */
    public function show(Request $request, string $id)
    {
        $path = LearningPath::with(['targetDepartment', 'targetPosition', 'items'])->find($id);
        if (! $path) {
            return $this->error('LEARNING_PATH_NOT_FOUND', __('api.learning_path.not_found'), 404);
        }

        $locale = $request->attributes->get('locale', 'id');

        return response()->json([
            'data' => [
                'id' => $path->id,
                'code' => $path->code,
                'title' => Localized::pick($path, 'title', $locale),
                'title_id' => $path->title_id,
                'title_en' => $path->title_en,
                'description' => Localized::pick($path, 'description', $locale),
                'target_rule_type' => $path->target_rule_type,
                'target_department_id' => $path->target_department_id,
                'target_department_name' => $path->targetDepartment ? Localized::pick($path->targetDepartment, 'name', $locale) : null,
                'target_position_id' => $path->target_position_id,
                'target_position_name' => $path->targetPosition ? Localized::pick($path->targetPosition, 'name', $locale) : null,
                'default_due_days' => $path->default_due_days,
                'renewal_interval_months' => $path->renewal_interval_months,
                'is_mandatory' => $path->is_mandatory,
                'is_active' => $path->is_active,
                'items' => $path->items->map(fn (LearningPathItem $item) => [
                    'id' => $item->id,
                    'sequence_order' => $item->sequence_order,
                    'item_type' => $item->item_type,
                    'item_id' => $item->item_id,
                    'is_mandatory' => $item->is_mandatory,
                    'prerequisite_item_id' => $item->prerequisite_item_id,
                ])->sortBy('sequence_order')->values(),
                'created_at' => $path->created_at?->toISOString(),
                'updated_at' => $path->updated_at?->toISOString(),
            ],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $locale],
        ]);
    }

    /** POST /api/v1/learning-paths — buat learning path baru. */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:50', 'unique:learning_paths,code'],
            'title_id' => ['required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'description_id' => ['nullable', 'string'],
            'description_en' => ['nullable', 'string'],
            'target_rule_type' => ['nullable', 'in:all,department,position,employee,individual'],
            'target_department_id' => ['nullable', 'uuid'],
            'target_position_id' => ['nullable', 'uuid'],
            'default_due_days' => ['nullable', 'integer', 'min:0'],
            'renewal_interval_months' => ['nullable', 'integer', 'min:0'],
            'is_mandatory' => ['sometimes', 'boolean'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        return DB::transaction(function () use ($validated, $request) {
            $pathId = (string) Str::uuid();
            $targetType = $validated['target_rule_type'] ?? 'all';
            if ($targetType === 'individual') {
                $targetType = 'employee';
            }

            $path = LearningPath::create([
                'id' => $pathId,
                'code' => $validated['code'],
                'title_id' => $validated['title_id'],
                'title_en' => $validated['title_en'] ?? $validated['title_id'],
                'description_id' => $validated['description_id'] ?? null,
                'description_en' => $validated['description_en'] ?? null,
                'target_rule_type' => $targetType,
                'target_department_id' => $validated['target_department_id'] ?? null,
                'target_position_id' => $validated['target_position_id'] ?? null,
                'default_due_days' => $validated['default_due_days'] ?? 30,
                'renewal_interval_months' => $validated['renewal_interval_months'] ?? null,
                'is_mandatory' => $validated['is_mandatory'] ?? false,
                'is_active' => $validated['is_active'] ?? true,
            ]);

            app(AuditLogger::class)->record(
                'learning_path', 'learning_path_created', 'learning_path', $pathId, null, $validated
            );

            return response()->json([
                'data' => $path->fresh(['targetDepartment', 'targetPosition']),
                'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
            ], 201);
        });
    }

    /** PATCH /api/v1/learning-paths/{id} — update learning path. */
    public function update(Request $request, string $id)
    {
        $path = LearningPath::find($id);
        if (! $path) {
            return $this->error('LEARNING_PATH_NOT_FOUND', __('api.learning_path.not_found'), 404);
        }

        $validated = $request->validate([
            'title_id' => ['sometimes', 'string', 'max:255'],
            'title_en' => ['sometimes', 'nullable', 'string', 'max:255'],
            'description_id' => ['sometimes', 'nullable', 'string'],
            'description_en' => ['sometimes', 'nullable', 'string'],
            'target_rule_type' => ['sometimes', 'in:all,department,position,employee,individual'],
            'target_department_id' => ['sometimes', 'nullable', 'uuid'],
            'target_position_id' => ['sometimes', 'nullable', 'uuid'],
            'default_due_days' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'renewal_interval_months' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'is_mandatory' => ['sometimes', 'boolean'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        if (($validated['target_rule_type'] ?? null) === 'individual') {
            $validated['target_rule_type'] = 'employee';
        }

        $old = $path->only(array_keys($validated));
        $path->update($validated);

        app(AuditLogger::class)->record(
            'learning_path', 'learning_path_updated', 'learning_path', $id, $old, $validated
        );

        return response()->json([
            'data' => $path->fresh(['targetDepartment', 'targetPosition']),
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** POST /api/v1/learning-paths/{id}/activate — aktifkan learning path. */
    public function activate(Request $request, string $id)
    {
        $path = LearningPath::find($id);
        if (! $path) {
            return $this->error('LEARNING_PATH_NOT_FOUND', __('api.learning_path.not_found'), 404);
        }

        $path->update(['is_active' => true]);

        app(AuditLogger::class)->record(
            'learning_path', 'learning_path_activated', 'learning_path', $id, ['is_active' => false], ['is_active' => true]
        );

        return response()->json([
            'data' => ['id' => $path->id, 'is_active' => $path->is_active],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** POST /api/v1/learning-paths/{id}/deactivate — nonaktifkan learning path. */
    public function deactivate(Request $request, string $id)
    {
        $path = LearningPath::find($id);
        if (! $path) {
            return $this->error('LEARNING_PATH_NOT_FOUND', __('api.learning_path.not_found'), 404);
        }

        $path->update(['is_active' => false]);

        app(AuditLogger::class)->record(
            'learning_path', 'learning_path_deactivated', 'learning_path', $id, ['is_active' => true], ['is_active' => false]
        );

        return response()->json([
            'data' => ['id' => $path->id, 'is_active' => $path->is_active],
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
