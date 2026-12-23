<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LearningPathItem extends Model
{
    use HasFactory;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'learning_path_id',
        'item_type',
        'item_id',
        'sequence_order',
        'is_mandatory',
        'prerequisite_item_id',
    ];

    protected function casts(): array
    {
        return [
            'is_mandatory' => 'boolean',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    public function learningPath()
    {
        return $this->belongsTo(LearningPath::class, 'learning_path_id');
    }

    public function prerequisite()
    {
        return $this->belongsTo(LearningPathItem::class, 'prerequisite_item_id');
    }
}
