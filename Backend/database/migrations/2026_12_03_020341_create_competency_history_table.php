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
        Schema::create('competency_history', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('employee_id');
            $table->foreign('employee_id')->references('id')->on('employees')->onDelete('cascade');
            $table->uuid('competency_id');
            $table->foreign('competency_id')->references('id')->on('competencies')->onDelete('cascade');
            $table->uuid('previous_level_id')->nullable();
            $table->foreign('previous_level_id')->references('id')->on('competency_levels')->onDelete('set null');
            $table->uuid('new_level_id')->nullable();
            $table->foreign('new_level_id')->references('id')->on('competency_levels')->onDelete('set null');
            $table->string('source_type', 50);
            $table->uuid('source_id')->nullable();
            $table->timestamp('recorded_at')->default(\Illuminate\Support\Facades\DB::raw('CURRENT_TIMESTAMP'));
            $table->timestampsTz();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('competency_history');
    }
};
