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
        Schema::create('sop_versions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('sop_id');
            $table->foreign('sop_id')->references('id')->on('sops')->onDelete('restrict');
            $table->string('version_number', 20);
            $table->text('file_storage_key');
            $table->string('file_checksum', 128);
            $table->text('change_summary')->nullable();
            $table->date('effective_date');
            $table->date('review_due_date')->nullable();
            $table->string('status', 30)->default('draft');
            $table->uuid('published_by')->nullable();
            $table->foreign('published_by')->references('id')->on('users')->onDelete('set null');
            $table->timestamp('published_at')->nullable();
            $table->unique(['sop_id', 'version_number']);
            $table->timestampsTz();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sop_versions');
    }
};
