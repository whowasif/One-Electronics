<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasTable('products')) {
            Schema::table('products', function (Blueprint $table) {
                if (!Schema::hasColumn('products', 'image_url')) {
                    $table->string('image_url')->nullable();
                }
                if (!Schema::hasColumn('products', 'image_public_id')) {
                    $table->string('image_public_id')->nullable()->after('image_url');
                }
            });
        }

        if (Schema::hasTable('blog')) {
            Schema::table('blog', function (Blueprint $table) {
                if (!Schema::hasColumn('blog', 'picture')) {
                    $table->string('picture')->nullable();
                }
                if (!Schema::hasColumn('blog', 'picture_public_id')) {
                    $table->string('picture_public_id')->nullable()->after('picture');
                }
            });
        }

        if (Schema::hasTable('product_category')) {
            Schema::table('product_category', function (Blueprint $table) {
                if (!Schema::hasColumn('product_category', 'picture_public_id')) {
                    $table->string('picture_public_id')->nullable()->after('picture');
                }
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('products')) {
            Schema::table('products', function (Blueprint $table) {
                if (Schema::hasColumn('products', 'image_public_id')) {
                    $table->dropColumn('image_public_id');
                }
            });
        }
        if (Schema::hasTable('blog')) {
            Schema::table('blog', function (Blueprint $table) {
                if (Schema::hasColumn('blog', 'picture_public_id')) {
                    $table->dropColumn('picture_public_id');
                }
            });
        }
        if (Schema::hasTable('product_category')) {
            Schema::table('product_category', function (Blueprint $table) {
                if (Schema::hasColumn('product_category', 'picture_public_id')) {
                    $table->dropColumn('picture_public_id');
                }
            });
        }
    }
};
