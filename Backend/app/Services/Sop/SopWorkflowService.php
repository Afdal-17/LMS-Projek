<?php

namespace App\Services\Sop;

use App\Models\Department;
use App\Models\Employee;
use App\Models\LearningAssignment;
use App\Models\Notification;
use App\Models\Position;
use App\Models\Sop;
use App\Models\SopAcknowledgement;
use App\Models\SopApproval;
use App\Models\SopTarget;
use App\Models\SopVersion;
use App\Models\SystemSetting;
use App\Models\User;
use App\Services\Audit\AuditLogger;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class SopWorkflowService
{
    public const VERSION_STATUSES = ['draft', 'pending_approval', 'approved', 'published', 'archived'];

    public function __construct(private AuditLogger $audit) {}

    /**
     * Buat SOP baru beserta versi pertama (draft).
     */
    public function createSop(array $data, UploadedFile $file, User $actor): Sop
    {
        return DB::transaction(function () use ($data, $file, $actor) {
            $sop = Sop::create([
                'sop_code' => $data['sop_code'],
                'category_id' => $data['category_code'],
                'owner_employee_id' => $data['owner_employee_id'] ?? $actor->employee?->id,
                'title_id' => $data['title_id'],
                'title_en' => $data['title_en'],
                'is_mandatory' => $data['is_mandatory'] ?? true,
                'requires_assessment' => $data['requires_assessment'] ?? false,
                'linked_assessment_id' => $data['linked_assessment_id'] ?? null,
                'status' => 'draft',
            ]);

            if (! $sop->owner_employee_id) {
                abort(422, __('api.sop.owner_required'));
            }

            $version = $this->storeVersion($sop, $data, $file, '1.0');

            $this->syncTargets($version, $data['targets'] ?? []);

            $this->audit->record('sop', 'sop_created', 'sop', $sop->id, null, [
                'sop_code' => $sop->sop_code,
                'version' => $version->version_number,
            ]);

            return $sop->fresh(['versions.targets', 'category', 'owner:id,full_name']);
        });
    }

    /**
     * Buat versi baru (draft) untuk SOP yang sudah ada.
     */
    public function createVersion(Sop $sop, array $data, UploadedFile $file, User $actor): SopVersion
    {
        if ($sop->status === 'archived') {
            abort(409, __('api.sop.archived'));
        }

        return DB::transaction(function () use ($sop, $data, $file) {
            $latest = $sop->versions()->orderByDesc('version_number')->first();
            $next = $latest ? ((int) Str::before($latest->version_number, '.') + 1).'.0' : '1.0';

            $version = $this->storeVersion($sop, $data, $file, $next);
            $this->syncTargets($version, $data['targets'] ?? $latest?->targets->map(fn ($t) => [
                'target_type' => $t->target_type,
                'target_id' => $t->target_id,
                'due_days_after_assign' => $t->due_days_after_assign,
            ])->all() ?? []);

            $this->audit->record('sop', 'sop_version_created', 'sop_version', $version->id, null, [
                'sop_id' => $sop->id,
                'version' => $version->version_number,
            ]);

            return $version->load('targets');
        });
    }

    /**
     * draft → pending_approval (jika approval workflow aktif) atau → approved (auto).
     */
    public function submit(SopVersion $version, User $actor): SopVersion
    {
        if ($version->status !== 'draft') {
            abort(409, __('api.sop.invalid_transition'));
        }

        $requiresApproval = $this->approvalRequired();
        $version->update(['status' => $requiresApproval ? 'pending_approval' : 'approved']);

        $this->audit->record('sop', 'sop_submitted', 'sop_version', $version->id, ['status' => 'draft'], [
            'status' => $version->status,
            'approval_required' => $requiresApproval,
        ]);

        if ($requiresApproval) {
            $this->notifyApprovers($version);
        }

        return $version->fresh();
    }

    /**
     * pending_approval → approved. Keputusan dicatat pada sop_approvals.
     */
    public function approve(SopVersion $version, User $actor, ?string $notes = null, string $decision = 'approved'): SopVersion
    {
        if ($version->status !== 'pending_approval') {
            abort(409, __('api.sop.invalid_transition'));
        }

        if (! in_array($decision, ['approved', 'rejected'], true)) {
            abort(422, __('api.sop.invalid_decision'));
        }

        DB::transaction(function () use ($version, $actor, $notes, $decision) {
            $step = (int) $version->approvals()->max('step_order') + 1;

            SopApproval::create([
                'sop_version_id' => $version->id,
                'approver_user_id' => $actor->id,
                'step_order' => $step,
                'decision' => $decision,
                'notes' => $notes,
                'decided_at' => now(),
            ]);

            $version->update(['status' => $decision === 'approved' ? 'approved' : 'draft']);
        });

        $this->audit->record('sop', 'sop_'.$decision, 'sop_version', $version->id, ['status' => 'pending_approval'], [
            'status' => $version->fresh()->status,
            'notes' => $notes,
        ]);

        return $version->fresh('approvals');
    }

    /**
     * approved → published. Versi published lama diarsipkan, assignment + notifikasi dibuat.
     */
    public function publish(SopVersion $version, User $actor, bool $force = false): SopVersion
    {
        $allowed = $force
            || $version->status === 'approved'
            || ($version->status === 'draft' && ! $this->approvalRequired());

        if (! $allowed) {
            abort(409, $version->status === 'published'
                ? __('api.sop.already_published')
                : __('api.sop.invalid_transition'));
        }

        DB::transaction(function () use ($version, $actor) {
            SopVersion::where('sop_id', $version->sop_id)
                ->where('id', '!=', $version->id)
                ->where('status', 'published')
                ->update(['status' => 'archived']);

            $version->update([
                'status' => 'published',
                'published_by' => $actor->id,
                'published_at' => now(),
            ]);

            $version->sop->update(['status' => 'active']);

            $this->assignTargets($version);
        });

        $this->audit->record('sop', 'sop_published', 'sop_version', $version->id, null, [
            'sop_id' => $version->sop_id,
            'version' => $version->version_number,
            'effective_date' => $version->effective_date->toDateString(),
        ]);

        return $version->fresh(['sop', 'targets']);
    }

    public function archive(Sop $sop, User $actor): Sop
    {
        if ($sop->status === 'archived') {
            abort(409, __('api.sop.already_archived'));
        }

        DB::transaction(function () use ($sop) {
            $sop->versions()->where('status', 'published')->update(['status' => 'archived']);
            $sop->update(['status' => 'archived']);
        });

        $this->audit->record('sop', 'sop_archived', 'sop', $sop->id, ['status' => 'active'], ['status' => 'archived']);

        return $sop->fresh('versions');
    }

    /**
     * Catat acknowledgement; assignment ditutup bila SOP tidak butuh asesmen.
     */
    public function acknowledge(SopVersion $version, Employee $employee, array $context = []): SopAcknowledgement
    {
        if ($version->status !== 'published') {
            abort(409, __('api.sop.not_published'));
        }

        if ($version->effective_date->isFuture()) {
            abort(409, __('api.sop.not_effective'));
        }

        if ($version->acknowledgements()->where('employee_id', $employee->id)->exists()) {
            abort(409, __('api.sop.already_acknowledged'));
        }

        $ack = DB::transaction(function () use ($version, $employee, $context) {
            $ack = SopAcknowledgement::create([
                'sop_version_id' => $version->id,
                'employee_id' => $employee->id,
                'acknowledged_at' => now(),
                'ip_address' => $context['ip_address'] ?? null,
                'user_agent' => $context['user_agent'] ?? null,
            ]);

            if (! $version->sop->requires_assessment) {
                LearningAssignment::where('employee_id', $employee->id)
                    ->where('item_type', 'sop')
                    ->where('item_id', $version->id)
                    ->whereIn('status', ['assigned', 'in_progress', 'overdue'])
                    ->update(['status' => 'completed', 'completed_at' => now()]);
            }

            return $ack;
        });

        $this->audit->record('sop', 'sop_acknowledged', 'sop_acknowledgement', $ack->id, null, [
            'sop_id' => $version->sop_id,
            'sop_version_id' => $version->id,
            'employee_id' => $employee->id,
        ]);

        return $ack;
    }

    /**
     * Ringkasan kepatuhan versi published terbaru.
     */
    public function compliance(Sop $sop): array
    {
        $version = $sop->versions()->where('status', 'published')->orderByDesc('version_number')->first();

        if (! $version) {
            return [
                'sop_id' => $sop->id,
                'sop_code' => $sop->sop_code,
                'version' => null,
                'targeted' => 0,
                'acknowledged' => 0,
                'pending' => 0,
                'requires_assessment' => (bool) $sop->requires_assessment,
                'rate' => 0.0,
            ];
        }

        $targeted = LearningAssignment::where('item_type', 'sop')
            ->where('item_id', $version->id)
            ->count();

        $acknowledged = $version->acknowledgements()->count();

        return [
            'sop_id' => $sop->id,
            'sop_code' => $sop->sop_code,
            'version' => $version->version_number,
            'effective_date' => $version->effective_date->toDateString(),
            'targeted' => $targeted,
            'acknowledged' => $acknowledged,
            'pending' => max(0, $targeted - $acknowledged),
            'requires_assessment' => (bool) $sop->requires_assessment,
            'rate' => $targeted > 0 ? round($acknowledged / $targeted, 4) : 0.0,
        ];
    }

    /**
     * Daftar SOP published yang menunggu acknowledgement karyawan.
     */
    public function pendingFor(Employee $employee): Collection
    {
        return LearningAssignment::with(['sopVersion.sop'])
            ->where('employee_id', $employee->id)
            ->where('item_type', 'sop')
            ->whereIn('status', ['assigned', 'in_progress', 'overdue'])
            ->whereHas('sopVersion', function ($q) {
                $q->where('status', 'published')->whereDate('effective_date', '<=', now()->toDateString());
            })
            ->get()
            ->reject(fn (LearningAssignment $a) => $a->sopVersion?->acknowledgements()
                ->where('employee_id', $a->employee_id)->exists())
            ->values();
    }

    private function storeVersion(Sop $sop, array $data, UploadedFile $file, string $number): SopVersion
    {
        $path = $file->storeAs("sops/{$sop->id}", "v{$number}.pdf", 'local');

        return SopVersion::create([
            'sop_id' => $sop->id,
            'version_number' => $number,
            'file_storage_key' => $path,
            'file_checksum' => hash_file('sha256', Storage::disk('local')->path($path)),
            'change_summary' => $data['change_summary'] ?? null,
            'effective_date' => $data['effective_date'],
            'review_due_date' => $data['review_due_date'] ?? null,
            'status' => 'draft',
        ]);
    }

    private function syncTargets(SopVersion $version, array $targets): void
    {
        $version->targets()->delete();

        foreach ($targets as $target) {
            $type = $target['target_type'];
            $id = $target['target_id'] ?? null;

            if (in_array($type, ['department', 'position', 'employee'], true) && ! $id) {
                abort(422, __('api.sop.target_required'));
            }

            $exists = match ($type) {
                'department' => Department::whereKey($id)->exists(),
                'position' => Position::whereKey($id)->exists(),
                'employee' => Employee::whereKey($id)->exists(),
                'all' => true,
                default => false,
            };

            if (! $exists) {
                abort(422, __('api.sop.target_invalid'));
            }

            SopTarget::create([
                'sop_version_id' => $version->id,
                'target_type' => $type,
                'target_id' => $type === 'all' ? null : $id,
                'due_days_after_assign' => $target['due_days_after_assign'] ?? 30,
            ]);
        }
    }

    /**
     * Buat assignment + notifikasi untuk seluruh karyawan target.
     */
    private function assignTargets(SopVersion $version): void
    {
        $version->loadMissing('sop', 'targets');

        foreach ($version->targets as $target) {
            $employees = match ($target->target_type) {
                'all' => Employee::query(),
                'department' => Employee::where('department_id', $target->target_id),
                'position' => Employee::where('position_id', $target->target_id),
                'employee' => Employee::whereKey($target->target_id),
                default => Employee::whereRaw('1 = 0'),
            };

            foreach ($employees->cursor() as $employee) {
                $due = $version->effective_date->copy()->addDays($target->due_days_after_assign);

                $assignment = LearningAssignment::firstOrCreate(
                    [
                        'employee_id' => $employee->id,
                        'item_type' => 'sop',
                        'item_id' => $version->id,
                    ],
                    [
                        'assignment_source' => 'sop_auto',
                        'is_mandatory' => $version->sop->is_mandatory,
                        'status' => 'assigned',
                        'assigned_at' => now(),
                        'due_at' => $due->endOfDay(),
                    ]
                );

                if ($assignment->wasRecentlyCreated) {
                    $this->notifyEmployee($employee, $version, $due);
                }
            }
        }
    }

    private function notifyEmployee(Employee $employee, SopVersion $version, $due): void
    {
        if (! $employee->user_id) {
            return;
        }

        $titleId = $version->sop->title_id;
        $titleEn = $version->sop->title_en;

        Notification::create([
            'user_id' => $employee->user_id,
            'event_type' => 'sop_assigned',
            'title_id' => 'SOP Wajib Dibaca: '.$titleId,
            'title_en' => 'Mandatory SOP: '.$titleEn,
            'body_id' => "SOP {$version->sop->sop_code} versi {$version->version_number} berlaku {$version->effective_date->toDateString()}. Batas konfirmasi {$due->toDateString()}.",
            'body_en' => "SOP {$version->sop->sop_code} version {$version->version_number} effective {$version->effective_date->toDateString()}. Acknowledge by {$due->toDateString()}.",
            'reference_type' => 'sop_version',
            'reference_id' => $version->id,
            'channel' => 'in_app',
            'is_read' => false,
            'sent_at' => now(),
        ]);
    }

    private function notifyApprovers(SopVersion $version): void
    {
        $userIds = User::whereHas('roles.permissions', fn ($q) => $q->where('code', 'sop.manage'))
            ->pluck('id')
            ->unique();

        foreach ($userIds as $userId) {
            Notification::create([
                'user_id' => $userId,
                'event_type' => 'sop_approval_requested',
                'title_id' => 'Persetujuan SOP: '.$version->sop->title_id,
                'title_en' => 'SOP Approval Request: '.$version->sop->title_en,
                'body_id' => "Versi {$version->version_number} menunggu persetujuan.",
                'body_en' => "Version {$version->version_number} is awaiting approval.",
                'reference_type' => 'sop_version',
                'reference_id' => $version->id,
                'channel' => 'in_app',
                'is_read' => false,
                'sent_at' => now(),
            ]);
        }
    }

    private function approvalRequired(): bool
    {
        $value = SystemSetting::where('key', 'sop.approval_required')->value('value');

        return in_array(strtolower((string) $value), ['1', 'true', 'yes', 'on'], true);
    }
}
