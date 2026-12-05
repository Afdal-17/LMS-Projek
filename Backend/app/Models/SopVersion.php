<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SopVersion extends Model
{
    use HasFactory;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'sop_id',
        'version_number',
        'file_storage_key',
        'file_checksum',
        'change_summary',
        'effective_date',
        'review_due_date',
        'published_by',
        'published_at',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'effective_date' => 'date',
            'review_due_date' => 'date',
            'published_at' => 'datetime',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    /**
     * Immutability (FR-SOP: dokumen published tidak boleh ditimpa).
     * Transisi status (publish/archive) tetap diizinkan.
     */
    protected static function booted(): void
    {
        static::updating(function (SopVersion $version) {
            if ($version->getOriginal('status') !== 'published') {
                return;
            }

            $content = [
                'sop_id',
                'version_number',
                'file_storage_key',
                'file_checksum',
                'change_summary',
                'effective_date',
                'review_due_date',
            ];

            if ($version->isDirty($content)) {
                throw new \RuntimeException('Versi SOP yang sudah published bersifat immutable; buat versi baru.');
            }
        });

        static::deleting(function (SopVersion $version) {
            if (in_array($version->status, ['published', 'archived'], true)) {
                throw new \RuntimeException('Versi SOP published/archived tidak boleh dihapus.');
            }
        });
    }

    public function sop()
    {
        return $this->belongsTo(Sop::class, 'sop_id');
    }

    public function publisher()
    {
        return $this->belongsTo(User::class, 'published_by');
    }

    public function targets()
    {
        return $this->hasMany(SopTarget::class, 'sop_version_id');
    }

    public function approvals()
    {
        return $this->hasMany(SopApproval::class, 'sop_version_id');
    }

    public function acknowledgements()
    {
        return $this->hasMany(SopAcknowledgement::class, 'sop_version_id');
    }
}
