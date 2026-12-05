<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Assessment extends Model
{
    use HasFactory;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'code',
        'title_id',
        'title_en',
        'passing_grade',
        'time_limit_minutes',
        'max_attempts',
        'randomize_questions',
        'randomize_options',
        'show_answer_review',
        'remedial_course_id',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'passing_grade' => 'decimal:2',
            'time_limit_minutes' => 'integer',
            'max_attempts' => 'integer',
            'randomize_questions' => 'boolean',
            'randomize_options' => 'boolean',
            'show_answer_review' => 'boolean',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    public function remedialCourse()
    {
        return $this->belongsTo(Course::class, 'remedial_course_id');
    }

    public function questions()
    {
        return $this->hasMany(Question::class, 'assessment_id')->orderBy('sequence_order');
    }

    public function attempts()
    {
        return $this->hasMany(AssessmentAttempt::class, 'assessment_id');
    }
}
