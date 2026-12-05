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
        Schema::create('hris_field_mappings', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('hris_field', 100)->unique();
            $table->string('lms_entity', 100);
            $table->string('lms_field', 100);
            $table->boolean('is_required')->default(true);
            $table->text('transform_rule')->nullable();
            $table->timestampsTz();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('hris_field_mappings');
    }
};
