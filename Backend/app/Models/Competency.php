<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Competency extends Model
{
    use HasFactory;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'code',
        'name_id',
        'name_en',
        'description_id',
        'description_en',
    ];

    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    public function levels()
    {
        return $this->hasMany(CompetencyLevel::class, 'competency_id')->orderBy('level_number');
    }

    public function positionCompetencies()
    {
        return $this->hasMany(PositionCompetency::class, 'competency_id');
    }

    public function employeeCompetencies()
    {
        return $this->hasMany(EmployeeCompetency::class, 'competency_id');
    }

    public function evaluationRubrics()
    {
        return $this->hasMany(EvaluationRubric::class, 'competency_id');
    }
}
