<?php

namespace App\Services\Learning;

use App\Models\AuditLog;
use App\Models\Employee;

/**
 * Assignment Engine (FR-LP-008).
 *
 * Dipanggil ketika HRIS sync mendeteksi karyawan baru, perubahan department_id,
 * atau perubahan position_id. Pada tahap ini engine mencatat event evaluasi;
 * pembuatan learning path / SOP assignment akan ditambahkan pada modul learning.
 */
class AssignmentEngine
{
    public function reevaluateForEmployee(Employee $employee, string $reason): void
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
    }
}
