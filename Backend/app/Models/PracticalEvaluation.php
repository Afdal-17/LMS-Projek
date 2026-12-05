<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PracticalEvaluation extends Model
{
    use HasFactory;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'employee_id',
        'evaluator_employee_id',
        'rubric_id',
        'recommended_level_id',
        'overall_result',
        'evaluator_notes',
        'improvement_recommendations',
        'evidence_storage_key',
        're_evaluation_scheduled_at',
        'is_published_to_employee',
        'submitted_at',
        'correction_of_id',
    ];

    protected function casts(): array
    {
        return [
            'is_published_to_employee' => 'boolean',
            're_evaluation_scheduled_at' => 'date',
            'submitted_at' => 'datetime',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    public function employee()
    {
        return $this->belongsTo(Employee::class, 'employee_id');
    }

    public function evaluator()
    {
        return $this->belongsTo(Employee::class, 'evaluator_employee_id');
    }

    public function rubric()
    {
        return $this->belongsTo(EvaluationRubric::class, 'rubric_id');
    }

    public function recommendedLevel()
    {
        return $this->belongsTo(CompetencyLevel::class, 'recommended_level_id');
    }

    public function correctionOf()
    {
        return $this->belongsTo(PracticalEvaluation::class, 'correction_of_id');
    }

    public function corrections()
    {
        return $this->hasMany(PracticalEvaluation::class, 'correction_of_id');
    }

    public function items()
    {
        return $this->hasMany(PracticalEvaluationItem::class, 'practical_evaluation_id');
    }
}
