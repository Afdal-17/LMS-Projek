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
        Schema::create('learning_assignments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('employee_id');
            $table->foreign('employee_id')->references('id')->on('employees')->onDelete('cascade');
            $table->string('assignment_source', 30); // manual, path_auto, sop_auto
            $table->uuid('learning_path_id')->nullable();
            $table->foreign('learning_path_id')->references('id')->on('learning_paths')->onDelete('set null');
            $table->string('item_type', 30); // course, sop, assessment
            $table->uuid('item_id');
            $table->boolean('is_mandatory')->default(true);
            $table->string('status', 30)->default('assigned'); // assigned, in_progress, completed, overdue
            $table->timestamp('assigned_at')->default(\Illuminate\Support\Facades\DB::raw('CURRENT_TIMESTAMP'));
            $table->timestamp('due_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestampsTz();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('learning_assignments');
    }
};
