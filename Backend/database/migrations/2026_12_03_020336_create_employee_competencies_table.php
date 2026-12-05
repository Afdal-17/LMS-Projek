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
        Schema::create('employee_competencies', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('employee_id');
            $table->foreign('employee_id')->references('id')->on('employees')->onDelete('cascade');
            $table->uuid('competency_id');
            $table->foreign('competency_id')->references('id')->on('competencies')->onDelete('cascade');
            $table->uuid('achieved_level_id')->nullable();
            $table->foreign('achieved_level_id')->references('id')->on('competency_levels')->onDelete('set null');
            $table->uuid('knowledge_evidence_id')->nullable();
            $table->uuid('practical_evidence_id')->nullable();
            $table->string('status', 30)->default('gap'); // gap, developing, met, exceeded
            $table->timestamp('evaluated_at')->nullable();
            $table->unique(['employee_id', 'competency_id']);
            $table->timestampsTz();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('employee_competencies');
    }
};
