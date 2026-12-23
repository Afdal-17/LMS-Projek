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
        Schema::create('sop_acknowledgements', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('sop_version_id');
            $table->foreign('sop_version_id')->references('id')->on('sop_versions')->onDelete('restrict');
            $table->uuid('employee_id');
            $table->foreign('employee_id')->references('id')->on('employees')->onDelete('restrict');
            $table->timestamp('acknowledged_at')->default(\Illuminate\Support\Facades\DB::raw('CURRENT_TIMESTAMP'));
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->unique(['sop_version_id', 'employee_id']);
            $table->timestampsTz();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sop_acknowledgements');
    }
};
