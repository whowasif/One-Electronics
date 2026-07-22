<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (!Schema::hasTable('blog')) {
            return;
        }

        Schema::table('blog', function (Blueprint $table) {
            if (!Schema::hasColumn('blog', 'blog_type')) {
                $table->string('blog_type', 255)->nullable();
            }
            if (!Schema::hasColumn('blog', 'date')) {
                $table->date('date')->nullable();
            }
            if (!Schema::hasColumn('blog', 'duration')) {
                $table->string('duration', 255)->nullable();
            }
            if (!Schema::hasColumn('blog', 'picture')) {
                $table->string('picture', 512)->nullable();
            }
            if (!Schema::hasColumn('blog', 'picture_public_id')) {
                $table->string('picture_public_id', 512)->nullable();
            }
            if (!Schema::hasColumn('blog', 'short_details')) {
                $table->text('short_details')->nullable();
            }
            if (!Schema::hasColumn('blog', 'full_blog')) {
                $table->longText('full_blog')->nullable();
            }
            if (!Schema::hasColumn('blog', 'featured')) {
                $table->boolean('featured')->default(false);
            }
        });

        // Best-effort backfill for `date`.
        try {
            DB::statement("UPDATE `blog` SET `date` = DATE(`published_at`) WHERE `date` IS NULL AND `published_at` IS NOT NULL");
        } catch (\Throwable $e) {
            // ignore
        }
        try {
            DB::statement("UPDATE `blog` SET `date` = DATE(`created_at`) WHERE `date` IS NULL AND `created_at` IS NOT NULL");
        } catch (\Throwable $e) {
            // ignore
        }
    }

    public function down(): void
    {
        // No down() to avoid data loss / complex column drops on shared hosting.
    }
};
