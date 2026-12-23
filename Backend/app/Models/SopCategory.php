<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SopCategory extends Model
{
    use HasFactory;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $primaryKey = 'code';

    protected $fillable = [
        'code',
        'name_id',
        'name_en',
        'risk_level',
    ];

    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    public function sops()
    {
        return $this->hasMany(Sop::class, 'category_id');
    }
}
