<?php

namespace App\Services\Hris;

use App\Models\Department;
use App\Models\Employee;
use App\Models\EmployeeManager;
use App\Models\HrisFieldMapping;
use App\Models\HrisSyncLog;
use App\Models\Notification;
use App\Models\Position;
use App\Models\Role;
use App\Models\User;
use App\Models\UserRole;
use App\Services\Learning\AssignmentEngine;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Throwable;

/**
 * Sinkronisasi HRIS → LMS sesuai hris-integration-specification.
 *
 * - HRIS adalah sumber otoritatif identitas/organisasi; LMS otoritatif aktivitas belajar.
 * - Upsert idempoten memakai external_hris_id sebagai kunci unik.
 * - Record yang hilang dari feed / menjadi inactive TIDAK dihapus (no silent deletion):
 *   akun dinonaktifkan, sesi diputus, assignment dibatalkan di modul terkait.
 * - Setiap eksekusi dicatat ke hris_sync_logs.
 */
class HrisSyncService
{
    public function __construct(private AssignmentEngine $assignmentEngine) {}

    /**
     * @param  array<int, array<string, mixed>>  $records
     */
    public function sync(array $records, string $triggerType = 'manual', ?string $triggeredBy = null, bool $reconcile = true): HrisSyncLog
    {
        $log = HrisSyncLog::create([
            'trigger_type' => $triggerType,
            'triggered_by_user_id' => $triggeredBy,
            'status' => 'started',
            'started_at' => now(),
        ]);

        $mappings = HrisFieldMapping::all();
        $succeeded = 0;
        $failed = 0;
        $skipped = 0;
        $errors = [];
        $seenExternalIds = [];

        foreach ($records as $index => $record) {
            try {
                $mapped = $this->mapRecord($record, $mappings);

                if (empty($mapped['employees.external_hris_id'])) {
                    throw new \RuntimeException('Field employees.external_hris_id wajib diisi.');
                }

                $result = $this->upsertEmployee($mapped);
                $seenExternalIds[] = $result['employee']->external_hris_id;

                match ($result['state']) {
                    'created', 'updated' => $succeeded++,
                    'skipped' => $skipped++,
                };

                if ($result['reassign']) {
                    $this->assignmentEngine->reevaluateForEmployee($result['employee'], $result['reassign']);
                }
            } catch (Throwable $e) {
                $failed++;
                $errors[] = [
                    'index' => $index,
                    'external_hris_id' => $record['employee_id'] ?? null,
                    'message' => $e->getMessage(),
                ];
            }
        }

        $deactivated = $reconcile ? $this->deactivateMissing($seenExternalIds) : 0;

        $log->update([
            'status' => 'completed',
            'total_records' => count($records),
            'succeeded_records' => $succeeded,
            'failed_records' => $failed,
            'skipped_records' => $skipped,
            'error_details' => $errors === [] ? null : json_encode([
                'errors' => $errors,
                'deactivated' => $deactivated,
            ], JSON_UNESCAPED_UNICODE),
            'finished_at' => now(),
        ]);

        if ($failed > 0) {
            $adminUsers = User::where('is_active', true)
                ->whereHas('roles', fn ($q) => $q->where('code', 'superadmin'))
                ->pluck('id');

            foreach ($adminUsers as $adminUserId) {
                Notification::create([
                    'user_id' => $adminUserId,
                    'event_type' => 'hris_sync_exception',
                    'title_id' => 'Pengecualian Sinkronisasi HRIS',
                    'title_en' => 'HRIS Synchronization Exception',
                    'body_id' => "Sinkronisasi HRIS selesai dengan {$failed} record gagal.",
                    'body_en' => "HRIS synchronization completed with {$failed} failed records.",
                    'reference_type' => 'hris_sync_log',
                    'reference_id' => $log->id,
                    'channel' => 'in_app',
                    'sent_at' => now(),
                ]);
            }
        }

        return $log->fresh();
    }

    /**
     * Terapkan hris_field_mappings: hris_field → lms_entity.lms_field.
     *
     * @param  array<string, mixed>  $record
     * @param  Collection<int, HrisFieldMapping>  $mappings
     * @return array<string, mixed>
     */
    private function mapRecord(array $record, $mappings): array
    {
        $mapped = [];

        foreach ($mappings as $mapping) {
            if (! array_key_exists($mapping->hris_field, $record)) {
                continue;
            }

            $value = $this->applyTransform($record[$mapping->hris_field], $mapping->transform_rule);
            $mapped[$mapping->lms_entity.'.'.$mapping->lms_field] = $value;
        }

        return $mapped;
    }

    private function applyTransform(mixed $value, ?string $rule): mixed
    {
        if ($value === null || $rule === null || $rule === '') {
            return $value;
        }

        return match (trim($rule)) {
            'trim' => is_string($value) ? trim($value) : $value,
            'lower' => is_string($value) ? Str::lower($value) : $value,
            'upper' => is_string($value) ? Str::upper($value) : $value,
            'date' => $value ? date('Y-m-d', strtotime((string) $value)) : null,
            'bool' => filter_var($value, FILTER_VALIDATE_BOOLEAN),
            default => $value,
        };
    }

    /**
     * @param  array<string, mixed>  $mapped
     * @return array{employee: Employee, state: string, reassign: ?string}
     */
    private function upsertEmployee(array $mapped): array
    {
        $externalId = $mapped['employees.external_hris_id'];
        $fullName = $mapped['employees.full_name'] ?? $externalId;
        $workEmail = $mapped['employees.work_email'] ?? null;

        if (! $workEmail) {
            throw new \RuntimeException('Field employees.work_email wajib diisi.');
        }

        $department = $this->resolveDepartment(
            $mapped['departments.external_hris_id'] ?? null,
            $mapped['departments.name'] ?? null
        );

        $position = $this->resolvePosition(
            $mapped['positions.external_hris_id'] ?? null,
            $mapped['positions.name'] ?? null,
            $department
        );

        $employmentStatus = $mapped['employees.employment_status'] ?? 'active';
        $isActive = ! in_array(Str::lower((string) $employmentStatus), ['inactive', 'terminated', 'resigned'], true);

        // Upsert akun login (identitas: work_email)
        $user = User::firstOrNew(['email' => $workEmail]);
        $userCreated = ! $user->exists;
        if ($userCreated) {
            $user->preferred_language = 'id';
        }
        $user->is_active = $isActive;
        $user->save();

        // Pastikan setiap akun hasil sinkronisasi memiliki minimal role default 'employee'
        if (! $user->roles()->exists()) {
            $employeeRole = Role::where('code', 'employee')->first();
            if ($employeeRole) {
                UserRole::updateOrCreate(
                    ['user_id' => $user->id, 'role_id' => $employeeRole->id],
                    ['scope_type' => $employeeRole->default_scope ?: 'personal', 'scope_department_id' => null],
                );
            }
        }

        $employee = Employee::firstOrNew(['external_hris_id' => $externalId]);
        $isNew = ! $employee->exists;

        $before = [
            'department_id' => $employee->department_id,
            'position_id' => $employee->position_id,
            'full_name' => $employee->full_name,
            'employment_status' => $employee->employment_status,
        ];

        $employee->fill([
            'user_id' => $user->id,
            'employee_number' => $mapped['employees.employee_number'] ?? $employee->employee_number,
            'full_name' => $fullName,
            'work_email' => $workEmail,
            'work_location' => $mapped['employees.work_location'] ?? $employee->work_location,
            'join_date' => $mapped['employees.join_date'] ?? $employee->join_date,
            'employment_status' => $employmentStatus,
            'last_synced_at' => now(),
        ]);

        // Penempatan organisasi hanya ditimpa bila feed benar-benar memuatnya,
        // agar payload parsial tidak mengosongkan department/position yang sudah ada.
        if (array_key_exists('departments.external_hris_id', $mapped) || array_key_exists('departments.name', $mapped)) {
            $employee->department_id = $department?->id;
        }

        if (array_key_exists('positions.external_hris_id', $mapped) || array_key_exists('positions.name', $mapped)) {
            $employee->position_id = $position?->id;
        }

        $dirty = $employee->isDirty([
            'full_name',
            'work_email',
            'department_id',
            'position_id',
            'work_location',
            'join_date',
            'employment_status',
            'user_id',
        ]);

        $employee->save();

        // Relasi manajer (employee_managers) bila manager_id dikirim
        $managerExternalId = $mapped['employee_managers.manager_id'] ?? null;
        if ($managerExternalId) {
            $manager = Employee::where('external_hris_id', $managerExternalId)->first();
            if ($manager && $manager->id !== $employee->id) {
                EmployeeManager::updateOrCreate(
                    ['employee_id' => $employee->id, 'manager_id' => $manager->id],
                    ['is_primary' => true, 'effective_from' => $employee->join_date, 'effective_to' => null]
                );
            }
        }

        $reassign = null;
        if ($isNew) {
            $reassign = 'new_employee';
        } elseif ($before['department_id'] !== $employee->department_id) {
            $reassign = 'department_changed';
        } elseif ($before['position_id'] !== $employee->position_id) {
            $reassign = 'position_changed';
        }

        $state = $isNew ? 'created' : ($dirty ? 'updated' : 'skipped');

        return ['employee' => $employee, 'state' => $state, 'reassign' => $reassign];
    }

    private function resolveDepartment(?string $externalId, ?string $name): ?Department
    {
        if (! $externalId && ! $name) {
            return null;
        }

        if ($externalId) {
            $dept = Department::where('external_hris_id', $externalId)->first();
            if ($dept) {
                return $dept;
            }
        }

        if ($name) {
            $dept = Department::where('name', $name)->first();
            if ($dept) {
                return $dept;
            }
        }

        return Department::create([
            'external_hris_id' => $externalId ?: 'DEPT-'.Str::upper(Str::slug($name ?? Str::random(6))),
            'code' => Str::upper(Str::limit(Str::slug($name ?? 'DEPT'), 50, '')),
            'name' => $name ?? $externalId,
            'is_active' => true,
        ]);
    }

    private function resolvePosition(?string $externalId, ?string $name, ?Department $department): ?Position
    {
        if (! $externalId && ! $name) {
            return null;
        }

        if ($externalId) {
            $position = Position::where('external_hris_id', $externalId)->first();
            if ($position) {
                return $position;
            }
        }

        if ($name) {
            $position = Position::where('name', $name)->first();
            if ($position) {
                return $position;
            }
        }

        return Position::create([
            'external_hris_id' => $externalId ?: 'POS-'.Str::upper(Str::slug($name ?? Str::random(6))),
            'department_id' => $department?->id,
            'code' => Str::upper(Str::limit(Str::slug($name ?? 'POS'), 50, '')),
            'name' => $name ?? $externalId,
            'is_active' => true,
        ]);
    }

    /**
     * Rekonsiliasi tanpa hard-delete: karyawan yang tidak ada di feed aktif
     * dinonaktifkan (user + status kepegawaian) dan sesinya diputus.
     *
     * @param  array<int, string>  $seenExternalIds
     */
    private function deactivateMissing(array $seenExternalIds): int
    {
        $stale = Employee::query()
            ->when($seenExternalIds !== [], fn ($q) => $q->whereNotIn('external_hris_id', $seenExternalIds))
            ->where('employment_status', '!=', 'inactive')
            ->whereDoesntHave('user.roles', fn ($q) => $q->where('code', 'superadmin'))
            ->get();

        $count = 0;
        foreach ($stale as $employee) {
            $employee->update(['employment_status' => 'inactive']);
            if ($employee->user_id) {
                User::whereKey($employee->user_id)->update(['is_active' => false]);
                DB::table('sessions')->where('user_id', $employee->user_id)->delete();
            }
            $count++;
        }

        return $count;
    }
}
