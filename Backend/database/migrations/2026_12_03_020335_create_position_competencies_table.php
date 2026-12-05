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
        Schema::create('position_competencies', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('position_id');
            $table->foreign('position_id')->references('id')->on('positions')->onDelete('cascade');
            $table->uuid('competency_id');
            $table->foreign('competency_id')->references('id')->on('competencies')->onDelete('cascade');
            $table->uuid('required_level_id');
            $table->foreign('required_level_id')->references('id')->on('competency_levels')->onDelete('restrict');
            $table->uuid('recommended_learning_path_id')->nullable();
            $table->foreign('recommended_learning_path_id')->references('id')->on('learning_paths')->onDelete('set null');
            $table->unique(['position_id', 'competency_id']);
            $table->timestampsTz();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('position_competencies');
    }
};
