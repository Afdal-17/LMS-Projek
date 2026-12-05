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
        Schema::create('sop_targets', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('sop_version_id');
            $table->foreign('sop_version_id')->references('id')->on('sop_versions')->onDelete('cascade');
            $table->string('target_type', 30);
            $table->uuid('target_id')->nullable();
            $table->integer('due_days_after_assign')->default(14);
            $table->timestampsTz();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sop_targets');
    }
};
