<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('course_translations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('course_id');
            $table->foreign('course_id')->references('id')->on('courses')->onDelete('cascade');
            $table->string('language_code', 5); // 'id' atau 'en'
            $table->string('title');
            $table->text('description')->nullable();
            $table->unique(['course_id', 'language_code']);
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('course_translations');
    }
};
