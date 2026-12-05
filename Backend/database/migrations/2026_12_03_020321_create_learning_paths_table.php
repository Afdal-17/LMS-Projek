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
        Schema::create('learning_paths', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('code', 50)->unique();
            $table->string('title_id', 255);
            $table->string('title_en', 255);
            $table->text('description_id')->nullable();
            $table->text('description_en')->nullable();
            $table->string('target_rule_type', 30); // department, position, employee, all
            $table->uuid('target_department_id')->nullable();
            $table->foreign('target_department_id')->references('id')->on('departments')->onDelete('set null');
            $table->uuid('target_position_id')->nullable();
            $table->foreign('target_position_id')->references('id')->on('positions')->onDelete('set null');
            $table->integer('default_due_days')->default(30);
            $table->integer('renewal_interval_months')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestampsTz();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('learning_paths');
    }
};
