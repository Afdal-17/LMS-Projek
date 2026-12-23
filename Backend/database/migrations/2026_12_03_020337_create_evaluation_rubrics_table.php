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
        Schema::create('evaluation_rubrics', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('competency_id');
            $table->foreign('competency_id')->references('id')->on('competencies')->onDelete('cascade');
            $table->string('title_id', 255);
            $table->string('title_en', 255);
            $table->text('criteria_definitions')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestampsTz();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('evaluation_rubrics');
    }
};
