<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Semua model di proyek ini memakai UUID primary key (lihat ERD).
        // Listener didaftarkan dengan wildcard karena event Eloquent
        // menyertakan nama kelas konkret: "eloquent.creating: App\Models\Role".
        Event::listen('eloquent.creating: *', function (string $eventName, array $data): void {
            $model = $data[0];

            if ($model->getIncrementing() === false
                && $model->getKeyType() === 'string'
                && empty($model->getKey())) {
                $model->setAttribute($model->getKeyName(), (string) Str::uuid());
            }
        });
    }
}
