<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PositionCompetency extends Model
{
    use HasFactory;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'position_id',
        'competency_id',
        'required_level_id',
        'recommended_learning_path_id',
    ];

    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    public function position()
    {
        return $this->belongsTo(Position::class, 'position_id');
    }

    public function competency()
    {
        return $this->belongsTo(Competency::class, 'competency_id');
    }

    public function requiredLevel()
    {
        return $this->belongsTo(CompetencyLevel::class, 'required_level_id');
    }

    public function recommendedLearningPath()
    {
        return $this->belongsTo(LearningPath::class, 'recommended_learning_path_id');
    }
}
