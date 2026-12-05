<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lessons', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('course_id');
            $table->foreign('course_id')->references('id')->on('courses')->onDelete('cascade');
            $table->integer('sequence_order');
            $table->string('title', 255);
            $table->string('content_type', 30); // video, pdf, document
            $table->integer('duration_seconds')->nullable();
            $table->unique(['course_id', 'sequence_order']);
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lessons');
    }
};
