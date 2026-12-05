<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('courses', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('code', 50)->unique();
            $table->boolean('is_mandatory')->default(false);
            $table->integer('estimated_duration_minutes')->nullable();
            $table->string('status', 30)->default('draft'); // draft, published, archived
            $table->uuid('created_by');
            $table->foreign('created_by')->references('id')->on('users')->onDelete('restrict');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('courses');
    }
};
