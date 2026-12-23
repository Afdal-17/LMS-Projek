<?php

namespace App\Services\Audit;

use App\Models\AuditLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuditLogger
{
    public function __construct(private ?Request $request = null)
    {
        $this->request ??= request();
    }

    /**
     * Tulis satu entri audit append-only.
     */
    public function record(
        string $eventCategory,
        string $action,
        string $entityType,
        ?string $entityId = null,
        ?array $oldValues = null,
        ?array $newValues = null,
        ?string $actorUserId = null,
    ): AuditLog {
        return AuditLog::create([
            'actor_user_id' => $actorUserId ?? Auth::id(),
            'event_category' => $eventCategory,
            'action' => $action,
            'entity_type' => $entityType,
            'entity_id' => $entityId,
            'old_values' => $oldValues,
            'new_values' => $newValues,
            'ip_address' => $this->request?->ip(),
            'user_agent' => $this->request?->userAgent(),
        ]);
    }
}
