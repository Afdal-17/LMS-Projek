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
        Schema::create('assessment_answers', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('attempt_id');
            $table->foreign('attempt_id')->references('id')->on('assessment_attempts')->onDelete('cascade');
            $table->uuid('question_id');
            $table->foreign('question_id')->references('id')->on('questions')->onDelete('restrict');
            $table->uuid('selected_option_id')->nullable();
            $table->foreign('selected_option_id')->references('id')->on('question_options')->onDelete('set null');
            $table->text('essay_answer')->nullable();
            $table->boolean('is_correct')->nullable();
            $table->decimal('points_earned', 5, 2)->default(0.00);
            $table->uuid('graded_by')->nullable();
            $table->foreign('graded_by')->references('id')->on('users')->onDelete('set null');
            $table->timestamp('graded_at')->nullable();
            $table->unique(['attempt_id', 'question_id']);
            $table->timestampsTz();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('assessment_answers');
    }
};
