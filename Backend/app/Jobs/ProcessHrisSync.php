<?php

namespace App\Jobs;

use App\Services\Hris\HrisSyncService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Throwable;

/**
 * Job sinkronisasi HRIS dengan bounded retry + backoff untuk kegagalan sementara
 * (timeout, 5xx, 429) sesuai hris-integration-specification bagian 3.2.
 */
class ProcessHrisSync implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    /** @var array<int, int> */
    public array $backoff = [30, 120, 300];

    /**
     * @param  array<int, array<string, mixed>>  $records
     */
    public function __construct(
        public array $records,
        public string $triggerType = 'manual',
        public ?string $triggeredBy = null,
        public bool $reconcile = true,
    ) {
    }

    public function handle(HrisSyncService $service): void
    {
        $service->sync($this->records, $this->triggerType, $this->triggeredBy, $this->reconcile);
    }

    public function failed(Throwable $exception): void
    {
        logger()->error('HRIS sync job gagal permanen', [
            'trigger_type' => $this->triggerType,
            'error' => $exception->getMessage(),
        ]);
    }
}
