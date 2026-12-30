<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('learning_materials', function (Blueprint $table) {
            if (! Schema::hasColumn('learning_materials', 'original_name')) {
                $table->string('original_name', 255)->nullable()->after('language_code');
            }
            if (! Schema::hasColumn('learning_materials', 'file_size')) {
                $table->bigInteger('file_size')->nullable()->after('mime_type');
            }
            if (! Schema::hasColumn('learning_materials', 'sequence_order')) {
                $table->integer('sequence_order')->default(0)->after('storage_key');
            }
            if (! Schema::hasColumn('learning_materials', 'external_url')) {
                $table->text('external_url')->nullable()->after('storage_key');
            }
            if (! Schema::hasColumn('learning_materials', 'thumbnail_url')) {
                $table->text('thumbnail_url')->nullable()->after('external_url');
            }
            if (! Schema::hasColumn('learning_materials', 'duration_seconds')) {
                $table->integer('duration_seconds')->nullable()->after('thumbnail_url');
            }

            $table->string('file_name', 255)->nullable()->change();
            $table->string('mime_type', 100)->nullable()->change();
            $table->bigInteger('file_size_bytes')->nullable()->change();
            $table->text('storage_key')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('learning_materials', function (Blueprint $table) {
            $cols = array_filter([
                Schema::hasColumn('learning_materials', 'original_name') ? 'original_name' : null,
                Schema::hasColumn('learning_materials', 'file_size') ? 'file_size' : null,
                Schema::hasColumn('learning_materials', 'sequence_order') ? 'sequence_order' : null,
                Schema::hasColumn('learning_materials', 'external_url') ? 'external_url' : null,
                Schema::hasColumn('learning_materials', 'thumbnail_url') ? 'thumbnail_url' : null,
                Schema::hasColumn('learning_materials', 'duration_seconds') ? 'duration_seconds' : null,
            ]);
            if ($cols !== []) {
                $table->dropColumn($cols);
            }
        });
    }
};
