<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Sop extends Model
{
    use HasFactory;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'sop_code',
        'category_id',
        'owner_employee_id',
        'title_id',
        'title_en',
        'is_mandatory',
        'requires_assessment',
        'linked_assessment_id',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'is_mandatory' => 'boolean',
            'requires_assessment' => 'boolean',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::deleting(function (Sop $sop) {
            if ($sop->versions()->where('status', 'published')->exists()) {
                throw new \RuntimeException('SOP dengan versi published tidak boleh dihapus.');
            }
        });
    }

    public function category()
    {
        return $this->belongsTo(SopCategory::class, 'category_id');
    }

    public function owner()
    {
        return $this->belongsTo(Employee::class, 'owner_employee_id');
    }

    public function versions()
    {
        return $this->hasMany(SopVersion::class, 'sop_id');
    }

    public function currentVersion()
    {
        return $this->hasOne(SopVersion::class, 'sop_id')->latest('version_number');
    }
}
