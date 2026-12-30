@echo off
REM =============================================================================
REM LMS Backend Workers — jalankan sekali saat mulai bekerja (atau otomatis
REM saat login Windows lewat folder Startup).
REM   1. Queue worker  : memproses job sinkronisasi HRIS (POST /hris/sync)
REM   2. Scheduler     : menjalankan auto-sync HRIS (hris:auto-sync) +
REM                      certificates:expire setiap menit
REM Hentikan: tutup kedua jendela "LMS ..." atau akhiri proses php.
REM =============================================================================
cd /d "%~dp0"
start "LMS Queue Worker" /min "C:\xampp\php\php.exe" artisan queue:work --sleep=3
start "LMS Scheduler" /min "C:\xampp\php\php.exe" artisan schedule:work
