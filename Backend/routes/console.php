<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Sertifikat: tandai expired + pengingat renewal (certification spec 1.4)
Schedule::command('certificates:expire')->dailyAt('01:00');

// Pengingat due date & overdue untuk pembelajaran wajib (FR-NOTIF)
Schedule::command('learning:send-reminders')->dailyAt('08:00');

// HRIS: sinkronisasi otomatis (pull feed) sesuai pengaturan
// hris_auto_sync/hris_schedule — dievaluasi di dalam command hris:auto-sync
Schedule::command('hris:auto-sync')->everyMinute();
