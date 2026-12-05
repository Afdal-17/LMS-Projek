<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PracticalEvaluationItem extends Model
{
    use HasFactory;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'practical_evaluation_id',
        'criterion_code',
        'criterion_label',
        'score',
        'observation_notes',
    ];

    protected function casts(): array
    {
        return [
            'score' => 'decimal:2',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    public function practicalEvaluation()
    {
        return $this->belongsTo(PracticalEvaluation::class, 'practical_evaluation_id');
    }
}
