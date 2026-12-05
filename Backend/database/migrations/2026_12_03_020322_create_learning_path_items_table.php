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
        Schema::create('learning_path_items', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('learning_path_id');
            $table->foreign('learning_path_id')->references('id')->on('learning_paths')->onDelete('cascade');
            $table->string('item_type', 30); // course, sop, assessment
            $table->uuid('item_id');
            $table->integer('sequence_order');
            $table->boolean('is_mandatory')->default(true);
            $table->uuid('prerequisite_item_id')->nullable();
            $table->unique('id');
            $table->foreign('prerequisite_item_id')->references('id')->on('learning_path_items')->onDelete('set null');
            $table->unique(['learning_path_id', 'sequence_order']);
            $table->timestampsTz();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('learning_path_items');
    }
};
