<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Employee extends Model
{
    use HasFactory;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'user_id',
        'external_hris_id',
        'employee_number',
        'full_name',
        'work_email',
        'department_id',
        'position_id',
        'work_location',
        'join_date',
        'employment_status',
        'last_synced_at',
    ];

    protected function casts(): array
    {
        return [
            'join_date' => 'date',
            'last_synced_at' => 'datetime',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function department()
    {
        return $this->belongsTo(Department::class, 'department_id');
    }

    public function position()
    {
        return $this->belongsTo(Position::class, 'position_id');
    }

    public function managedBy()
    {
        return $this->belongsToMany(Employee::class, 'employee_managers', 'employee_id', 'manager_id')
            ->withPivot(['is_primary', 'effective_from', 'effective_to'])
            ->withTimestamps();
    }

    public function subordinates()
    {
        return $this->belongsToMany(Employee::class, 'employee_managers', 'manager_id', 'employee_id')
            ->withPivot(['is_primary', 'effective_from', 'effective_to'])
            ->withTimestamps();
    }
}
