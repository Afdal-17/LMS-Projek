<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sop_categories', function (Blueprint $table) {
            $table->string('code', 50)->primary();
            $table->string('name_id', 150);
            $table->string('name_en', 150);
            $table->string('risk_level', 30)->default('standard'); // low, standard, high, critical
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sop_categories');
    }
};
