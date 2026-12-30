<?php

namespace App\Services\Learning;

use App\Models\AuditLog;
use App\Models\Employee;
use App\Models\LearningAssignment;
use App\Models\LearningPath;
use App\Models\SopAcknowledgement;
use App\Models\SopTarget;
use App\Services\Notification\NotificationService;
use Illuminate\Support\Str;

/**
 * Assignment Engine (FR-LP-006, FR-LP-008, FR-LP-009, FR-SOP-005).
 *
 * Menetapkan learning path & SOP target otomatis berdasarkan atribut HRIS
 * (all, departemen, jabatan, karyawan) dan mempertahankan histori assignment lama.
 */
class AssignmentEngine
{
    public function reevaluateForEmployee(Employee $employee, string $reason): int
    {
        AuditLog::create([
            'actor_user_id' => null,
            'event_category' => 'assignment',
            'action' => 'reevaluate_triggered',
            'entity_type' => 'employee',
            'entity_id' => $employee->id,
            'new_values' => [
                'reason' => $reason,
                'department_id' => $employee->department_id,
                'position_id' => $employee->position_id,
            ],
        ]);

        if ($employee->employment_status !== 'active') {
            return 0;
        }

        $createdCount = 0;

        $matchingPaths = LearningPath::with('items')
            ->where('is_active', true)
            ->where(function ($q) use ($employee) {
                $q->where('target_rule_type', 'all');
                if ($employee->department_id) {
                    $q->orWhere(function ($sub) use ($employee) {
                        $sub->where('target_rule_type', 'department')
                            ->where('target_department_id', $employee->department_id);
                    });
                }
                if ($employee->position_id) {
                    $q->orWhere(function ($sub) use ($employee) {
                        $sub->where('target_rule_type', 'position')
                            ->where('target_position_id', $employee->position_id);
                    });
                }
            })
            ->get();

        foreach ($matchingPaths as $path) {
            $dueAt = $path->default_due_days
                ? now()->addDays((int) $path->default_due_days)
                : null;

            foreach ($path->items as $item) {
                $exists = LearningAssignment::where('employee_id', $employee->id)
                    ->where('learning_path_id', $path->id)
                    ->where('item_type', $item->item_type)
                    ->where('item_id', $item->item_id)
                    ->whereIn('status', ['assigned', 'in_progress', 'completed'])
                    ->exists();

                if ($exists) {
                    continue;
                }

                LearningAssignment::create([
                    'id' => (string) Str::uuid(),
                    'employee_id' => $employee->id,
                    'assignment_source' => 'path_auto',
                    'learning_path_id' => $path->id,
                    'item_type' => $item->item_type,
                    'item_id' => $item->item_id,
                    'is_mandatory' => (bool) $item->is_mandatory,
                    'status' => 'assigned',
                    'assigned_at' => now(),
                    'due_at' => $dueAt,
                ]);

                $createdCount++;
            }
        }

        // Evaluasi ulang target SOP aktif & published berdasarkan atribut HRIS (FR-LP-008)
        $matchingSopTargets = SopTarget::with('sopVersion.sop')
            ->whereHas('sopVersion', function ($q) {
                $q->where('status', 'published')
                    ->whereHas('sop', fn ($s) => $s->where('status', 'active'));
            })
            ->where(function ($q) use ($employee) {
                $q->where('target_type', 'all')
                    ->orWhere(fn ($sub) => $sub->where('target_type', 'employee')->where('target_id', $employee->id));
                if ($employee->department_id) {
                    $q->orWhere(fn ($sub) => $sub->where('target_type', 'department')->where('target_id', $employee->department_id));
                }
                if ($employee->position_id) {
                    $q->orWhere(fn ($sub) => $sub->where('target_type', 'position')->where('target_id', $employee->position_id));
                }
            })
            ->get();

        foreach ($matchingSopTargets as $target) {
            $versionId = $target->sop_version_id;

            $alreadyAck = SopAcknowledgement::where('employee_id', $employee->id)
                ->where('sop_version_id', $versionId)
                ->exists();
            if ($alreadyAck) {
                continue;
            }

            $alreadyAssigned = LearningAssignment::where('employee_id', $employee->id)
                ->where('item_type', 'sop')
                ->where('item_id', $versionId)
                ->whereIn('status', ['assigned', 'in_progress', 'completed'])
                ->exists();
            if ($alreadyAssigned) {
                continue;
            }

            LearningAssignment::create([
                'id' => (string) Str::uuid(),
                'employee_id' => $employee->id,
                'assignment_source' => 'sop_auto',
                'learning_path_id' => null,
                'item_type' => 'sop',
                'item_id' => $versionId,
                'is_mandatory' => (bool) ($target->sopVersion?->sop?->is_mandatory ?? true),
                'status' => 'assigned',
                'assigned_at' => now(),
                'due_at' => now()->addDays((int) ($target->due_days_after_assign ?? 14)),
            ]);

            $createdCount++;
        }

        if ($createdCount > 0 && $employee->user_id) {
            app(NotificationService::class)->send(
                userId: $employee->user_id,
                eventType: 'learning_assignment_created',
                titleId: 'Penugasan Pembelajaran Baru',
                titleEn: 'New Learning Assignment',
                bodyId: "{$createdCount} item pembelajaran/SOP baru telah ditetapkan untuk Anda.",
                bodyEn: "{$createdCount} new learning/SOP items have been assigned to you.",
                referenceType: 'employee',
                referenceId: $employee->id,
            );
        }

        return $createdCount;
    }
}
