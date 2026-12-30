<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Lesson extends Model
{
    use HasFactory;

    protected $keyType = 'string';

    public $incrementing = false;

    protected $fillable = [
        'id',
        'course_id',
        'sequence_order',
        'title',
        'content_type',
        'duration_seconds',
    ];

    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    public function course()
    {
        return $this->belongsTo(Course::class, 'course_id');
    }

    public function translations()
    {
        return $this->hasMany(LessonTranslation::class, 'lesson_id');
    }

    public function materials()
    {
        return $this->hasMany(LearningMaterial::class, 'lesson_id')->orderBy('sequence_order');
    }
}
