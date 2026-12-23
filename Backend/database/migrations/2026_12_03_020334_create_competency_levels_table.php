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
        Schema::create('competency_levels', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('competency_id');
            $table->foreign('competency_id')->references('id')->on('competencies')->onDelete('cascade');
            $table->integer('level_number');
            $table->string('label_id', 100);
            $table->string('label_en', 100);
            $table->text('criteria_description_id')->nullable();
            $table->text('criteria_description_en')->nullable();
            $table->unique(['competency_id', 'level_number']);
            $table->timestampsTz();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('competency_levels');
    }
};
