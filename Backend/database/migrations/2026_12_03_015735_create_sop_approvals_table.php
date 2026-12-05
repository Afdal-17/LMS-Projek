<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sop_approvals', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('sop_version_id');
            $table->foreign('sop_version_id')->references('id')->on('sop_versions')->onDelete('cascade');
            $table->uuid('approver_user_id');
            $table->foreign('approver_user_id')->references('id')->on('users')->onDelete('restrict');
            $table->integer('step_order')->default(1);
            $table->string('decision', 30)->default('pending'); // pending, approved, rejected
            $table->text('notes')->nullable();
            $table->timestamp('decided_at')->nullable();
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sop_approvals');
    }
};
