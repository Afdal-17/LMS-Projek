<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AuditLog extends Model
{
    use HasFactory;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'actor_user_id',
        'event_category',
        'action',
        'entity_type',
        'entity_id',
        'old_values',
        'new_values',
        'ip_address',
        'user_agent',
    ];

    protected function casts(): array
    {
        return [
            'old_values' => 'array',
            'new_values' => 'array',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    /**
     * Audit log bersifat append-only (NFR-011): update dan delete dilarang.
     */
    protected static function booted(): void
    {
        static::updating(function (): void {
            throw new \RuntimeException('Audit log bersifat append-only dan tidak boleh diubah.');
        });

        static::deleting(function (): void {
            throw new \RuntimeException('Audit log bersifat append-only dan tidak boleh dihapus.');
        });
    }

    public function actor()
    {
        return $this->belongsTo(User::class, 'actor_user_id');
    }
}
