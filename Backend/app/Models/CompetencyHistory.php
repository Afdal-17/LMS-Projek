<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CompetencyHistory extends Model
{
    use HasFactory;

    protected $table = 'competency_history';

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'employee_id',
        'competency_id',
        'previous_level_id',
        'new_level_id',
        'source_type',
        'source_id',
        'recorded_at',
    ];

    protected function casts(): array
    {
        return [
            'recorded_at' => 'datetime',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    public function employee()
    {
        return $this->belongsTo(Employee::class, 'employee_id');
    }

    public function competency()
    {
        return $this->belongsTo(Competency::class, 'competency_id');
    }

    public function previousLevel()
    {
        return $this->belongsTo(CompetencyLevel::class, 'previous_level_id');
    }

    public function newLevel()
    {
        return $this->belongsTo(CompetencyLevel::class, 'new_level_id');
    }
}
