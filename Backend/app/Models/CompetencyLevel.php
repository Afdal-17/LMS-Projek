<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CompetencyLevel extends Model
{
    use HasFactory;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'competency_id',
        'level_number',
        'label_id',
        'label_en',
        'criteria_description_id',
        'criteria_description_en',
    ];

    protected function casts(): array
    {
        return [
            'level_number' => 'integer',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    public function competency()
    {
        return $this->belongsTo(Competency::class, 'competency_id');
    }

    public function positionCompetencies()
    {
        return $this->hasMany(PositionCompetency::class, 'required_level_id');
    }

    public function employeeCompetencies()
    {
        return $this->hasMany(EmployeeCompetency::class, 'achieved_level_id');
    }
}
