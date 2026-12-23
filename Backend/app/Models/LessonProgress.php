<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LessonProgress extends Model
{
    use HasFactory;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'employee_id',
        'lesson_id',
        'learning_assignment_id',
        'last_position_seconds',
        'is_completed',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'last_position_seconds' => 'integer',
            'is_completed' => 'boolean',
            'completed_at' => 'datetime',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    public function employee()
    {
        return $this->belongsTo(Employee::class, 'employee_id');
    }

    public function lesson()
    {
        return $this->belongsTo(Lesson::class, 'lesson_id');
    }

    public function learningAssignment()
    {
        return $this->belongsTo(LearningAssignment::class, 'learning_assignment_id');
    }
}
