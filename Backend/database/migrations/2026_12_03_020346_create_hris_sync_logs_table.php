<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('hris_sync_logs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('trigger_type', 50); // manual, scheduled, webhook
            $table->uuid('triggered_by_user_id')->nullable();
            $table->foreign('triggered_by_user_id')->references('id')->on('users')->onDelete('set null');
            $table->string('status', 30); // started, completed, failed
            $table->integer('total_records')->default(0);
            $table->integer('succeeded_records')->default(0);
            $table->integer('failed_records')->default(0);
            $table->integer('skipped_records')->default(0);
            $table->text('error_details')->nullable();
            $table->timestamp('started_at')->default(\Illuminate\Support\Facades\DB::raw('CURRENT_TIMESTAMP'));
            $table->timestamp('finished_at')->nullable();
            $table->timestampsTz();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('hris_sync_logs');
    }
};
