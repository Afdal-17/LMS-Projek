<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('courses', function (Blueprint $table) {
            if (!Schema::hasColumn('courses', 'title_id')) {
                $table->string('title_id')->nullable();
            }
            if (!Schema::hasColumn('courses', 'title_en')) {
                $table->string('title_en')->nullable();
            }
            if (!Schema::hasColumn('courses', 'description_id')) {
                $table->text('description_id')->nullable();
            }
            if (!Schema::hasColumn('courses', 'description_en')) {
                $table->text('description_en')->nullable();
            }
        });
    }

    public function down(): void
    {
        Schema::table('courses', function (Blueprint $table) {
            $table->dropColumn(['title_id', 'title_en', 'description_id', 'description_en']);
        });
    }
};
