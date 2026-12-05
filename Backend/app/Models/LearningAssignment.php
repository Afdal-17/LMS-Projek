<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LearningAssignment extends Model
{
    use HasFactory;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'employee_id',
        'assignment_source',
        'learning_path_id',
        'item_type',
        'item_id',
        'is_mandatory',
        'status',
        'assigned_at',
        'due_at',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'is_mandatory' => 'boolean',
            'assigned_at' => 'datetime',
            'due_at' => 'datetime',
            'completed_at' => 'datetime',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    public function employee()
    {
        return $this->belongsTo(Employee::class, 'employee_id');
    }

    public function learningPath()
    {
        return $this->belongsTo(LearningPath::class, 'learning_path_id');
    }

    public function courseProgress()
    {
        return $this->hasMany(CourseProgress::class, 'learning_assignment_id');
    }

    public function sopVersion()
    {
        return $this->belongsTo(SopVersion::class, 'item_id');
    }

    public function lessonProgress()
    {
        return $this->hasMany(LessonProgress::class, 'learning_assignment_id');
    }

    public function assessmentAttempts()
    {
        return $this->hasMany(AssessmentAttempt::class, 'learning_assignment_id');
    }
}
