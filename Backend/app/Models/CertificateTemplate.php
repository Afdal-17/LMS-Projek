<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CertificateTemplate extends Model
{
    use HasFactory;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'code',
        'name',
        'template_storage_key',
        'validity_months',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'validity_months' => 'integer',
            'is_active' => 'boolean',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    public function certificates()
    {
        return $this->hasMany(Certificate::class, 'template_id');
    }
}
