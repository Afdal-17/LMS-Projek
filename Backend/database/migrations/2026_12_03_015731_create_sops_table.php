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
        Schema::create('sops', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('sop_code', 50)->unique();
            $table->string('category_id', 50);
            $table->foreign('category_id')->references('code')->on('sop_categories')->onDelete('restrict');
            $table->uuid('owner_employee_id');
            $table->foreign('owner_employee_id')->references('id')->on('employees')->onDelete('restrict');
            $table->string('title_id', 255);
            $table->string('title_en', 255);
            $table->boolean('is_mandatory')->default(true);
            $table->boolean('requires_assessment')->default(false);
            $table->uuid('linked_assessment_id')->nullable();
            $table->string('status', 30)->default('draft');
            $table->timestampsTz();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sops');
    }
};
