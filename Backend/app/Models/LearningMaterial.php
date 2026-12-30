<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LearningMaterial extends Model
{
    use HasFactory;

    protected $keyType = 'string';

    public $incrementing = false;

    protected $fillable = [
        'id',
        'lesson_id',
        'language_code',
        'file_name',
        'original_name',
        'mime_type',
        'file_size',
        'file_size_bytes',
        'storage_key',
        'external_url',
        'thumbnail_url',
        'duration_seconds',
        'sequence_order',
    ];

    protected function casts(): array
    {
        return [
            'file_size' => 'integer',
            'file_size_bytes' => 'integer',
            'duration_seconds' => 'integer',
            'sequence_order' => 'integer',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    public function lesson()
    {
        return $this->belongsTo(Lesson::class, 'lesson_id');
    }
}
