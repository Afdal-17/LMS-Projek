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
        Schema::create('practical_evaluation_items', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('practical_evaluation_id');
            $table->foreign('practical_evaluation_id')->references('id')->on('practical_evaluations')->onDelete('cascade');
            $table->string('criterion_code', 100);
            $table->string('criterion_label', 255);
            $table->decimal('score', 5, 2)->nullable();
            $table->text('observation_notes')->nullable();
            $table->timestampsTz();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('practical_evaluation_items');
    }
};
