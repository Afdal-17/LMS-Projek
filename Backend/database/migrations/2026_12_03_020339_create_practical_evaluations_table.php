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
        Schema::create('practical_evaluations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('employee_id');
            $table->foreign('employee_id')->references('id')->on('employees')->onDelete('cascade');
            $table->uuid('evaluator_employee_id');
            $table->foreign('evaluator_employee_id')->references('id')->on('employees')->onDelete('restrict');
            $table->uuid('rubric_id');
            $table->foreign('rubric_id')->references('id')->on('evaluation_rubrics')->onDelete('restrict');
            $table->uuid('recommended_level_id')->nullable();
            $table->foreign('recommended_level_id')->references('id')->on('competency_levels')->onDelete('set null');
            $table->string('overall_result', 30)->default('draft'); // draft, submitted, approved, rejected
            $table->text('evaluator_notes')->nullable();
            $table->text('improvement_recommendations')->nullable();
            $table->text('evidence_storage_key')->nullable();
            $table->date('re_evaluation_scheduled_at')->nullable();
            $table->boolean('is_published_to_employee')->default(false);
            $table->timestamp('submitted_at')->nullable();
            $table->uuid('correction_of_id')->nullable();
            $table->unique('id');
            $table->foreign('correction_of_id')->references('id')->on('practical_evaluations')->onDelete('set null');
            $table->timestampsTz();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('practical_evaluations');
    }
};
