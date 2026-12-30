<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LearningPath extends Model
{
    use HasFactory;

    protected $keyType = 'string';

    public $incrementing = false;

    protected $fillable = [
        'code',
        'title_id',
        'title_en',
        'description_id',
        'description_en',
        'target_rule_type',
        'target_department_id',
        'target_position_id',
        'default_due_days',
        'renewal_interval_months',
        'is_mandatory',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'default_due_days' => 'integer',
            'renewal_interval_months' => 'integer',
            'is_mandatory' => 'boolean',
            'is_active' => 'boolean',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    public function targetDepartment()
    {
        return $this->belongsTo(Department::class, 'target_department_id');
    }

    public function targetPosition()
    {
        return $this->belongsTo(Position::class, 'target_position_id');
    }

    public function items()
    {
        return $this->hasMany(LearningPathItem::class, 'learning_path_id')->orderBy('sequence_order');
    }

    public function assignments()
    {
        return $this->hasMany(LearningAssignment::class, 'learning_path_id');
    }
}
