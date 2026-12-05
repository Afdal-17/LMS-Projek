<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lesson_translations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('lesson_id');
            $table->foreign('lesson_id')->references('id')->on('lessons')->onDelete('cascade');
            $table->string('language_code', 5); // 'id' atau 'en'
            $table->string('title', 255);
            $table->text('body_text')->nullable();
            $table->unique(['lesson_id', 'language_code']);
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lesson_translations');
    }
};
