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
        Schema::create('assessment_attempts', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('assessment_id');
            $table->foreign('assessment_id')->references('id')->on('assessments')->onDelete('cascade');
            $table->uuid('employee_id');
            $table->foreign('employee_id')->references('id')->on('employees')->onDelete('cascade');
            $table->uuid('learning_assignment_id')->nullable();
            $table->foreign('learning_assignment_id')->references('id')->on('learning_assignments')->onDelete('set null');
            $table->integer('attempt_number');
            $table->decimal('passing_grade_snapshot', 5, 2);
            $table->text('questions_snapshot')->nullable();
            $table->decimal('score', 5, 2)->nullable();
            $table->string('status', 30)->default('in_progress'); // in_progress, submitted, graded
            $table->timestamp('started_at')->default(\Illuminate\Support\Facades\DB::raw('CURRENT_TIMESTAMP'));
            $table->timestamp('submitted_at')->nullable();
            $table->unique(['assessment_id', 'employee_id', 'attempt_number']);
            $table->timestampsTz();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('assessment_attempts');
    }
};
