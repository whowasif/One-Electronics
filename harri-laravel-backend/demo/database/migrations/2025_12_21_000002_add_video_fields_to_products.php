<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasTable('products')) {
            Schema::table('products', function (Blueprint $table) {
                if (!Schema::hasColumn('products', 'video_url')) {
                    $table->string('video_url')->nullable()->after('image_public_id');
                }
                if (!Schema::hasColumn('products', 'video_public_id')) {
                    $table->string('video_public_id')->nullable()->after('video_url');
                }
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('products')) {
            Schema::table('products', function (Blueprint $table) {
                if (Schema::hasColumn('products', 'video_public_id')) {
                    $table->dropColumn('video_public_id');
                }
                if (Schema::hasColumn('products', 'video_url')) {
                    $table->dropColumn('video_url');
                }
            });
        }
    }
};
