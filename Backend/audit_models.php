<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Support\Facades\Schema;

$files = glob(__DIR__.'/app/Models/*.php');
$issues = [];
foreach ($files as $f) {
    $base = basename($f, '.php');
    $class = 'App\\Models\\'.$base;
    if (!class_exists($class)) continue;
    try { $m = new $class; } catch (\Throwable $e) { $issues[] = "$base: instantiate error"; continue; }
    if (!($m instanceof \Illuminate\Database\Eloquent\Model)) continue;
    $table = $m->getTable();
    if (!Schema::hasTable($table)) { $issues[] = "$base: TABLE '$table' MISSING"; continue; }
    $cols = Schema::getColumnListing($table);
    $missing = array_values(array_diff($m->getFillable(), $cols));
    if ($missing) $issues[] = "$base ($table): fillable not in DB -> ".implode(',', $missing);
    $cm = array_values(array_diff(array_keys($m->getCasts()), ['id']));
    $cm = array_values(array_diff($cm, $cols));
    if ($cm) $issues[] = "$base ($table): casts not in DB -> ".implode(',', $cm);
}
echo $issues ? implode(PHP_EOL, $issues) : 'NO MISMATCH';
echo PHP_EOL;
