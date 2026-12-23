<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HrisSyncLog extends Model
{
    use HasFactory;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'trigger_type',
        'triggered_by_user_id',
        'status',
        'total_records',
        'succeeded_records',
        'failed_records',
        'skipped_records',
        'error_details',
        'started_at',
        'finished_at',
    ];

    protected function casts(): array
    {
        return [
            'total_records' => 'integer',
            'succeeded_records' => 'integer',
            'failed_records' => 'integer',
            'skipped_records' => 'integer',
            'started_at' => 'datetime',
            'finished_at' => 'datetime',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    public function triggeredBy()
    {
        return $this->belongsTo(User::class, 'triggered_by_user_id');
    }
}
