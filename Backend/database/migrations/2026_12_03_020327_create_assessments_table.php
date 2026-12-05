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
        Schema::create('assessments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('code', 50)->unique();
            $table->string('title_id', 255);
            $table->string('title_en', 255);
            $table->decimal('passing_grade', 5, 2)->default(75.00);
            $table->integer('time_limit_minutes')->nullable();
            $table->integer('max_attempts')->default(3);
            $table->boolean('randomize_questions')->default(false);
            $table->boolean('randomize_options')->default(false);
            $table->boolean('show_answer_review')->default(false);
            $table->uuid('remedial_course_id')->nullable();
            $table->foreign('remedial_course_id')->references('id')->on('courses')->onDelete('set null');
            $table->string('status', 30)->default('draft'); // draft, published, archived
            $table->timestampsTz();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('assessments');
    }
};
