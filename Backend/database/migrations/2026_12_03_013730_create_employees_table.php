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
        Schema::create('employees', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('user_id')->nullable()->unique();
            $table->foreign('user_id')->references('id')->on('users')->onDelete('set null');
            $table->string('external_hris_id', 100)->unique();
            $table->string('employee_number', 50)->nullable();
            $table->string('full_name', 200);
            $table->string('work_email', 255)->unique();
            $table->uuid('department_id')->nullable();
            $table->foreign('department_id')->references('id')->on('departments')->onDelete('restrict');
            $table->uuid('position_id')->nullable();
            $table->foreign('position_id')->references('id')->on('positions')->onDelete('restrict');
            $table->string('work_location', 150)->nullable();
            $table->date('join_date')->nullable();
            $table->string('employment_status', 50); // active, inactive, terminated
            $table->timestamp('last_synced_at')->nullable();
            $table->timestampsTz();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('employees');
    }
};
