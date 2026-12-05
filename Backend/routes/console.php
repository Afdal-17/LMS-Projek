<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Sertifikat: tandai expired + pengingat renewal (certification spec 1.4)
Schedule::command('certificates:expire')->dailyAt('01:00');
