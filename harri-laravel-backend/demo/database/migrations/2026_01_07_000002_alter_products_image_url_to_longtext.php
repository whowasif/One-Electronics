<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (!Schema::hasTable('products') || !Schema::hasColumn('products', 'image_url')) {
            return;
        }

        // Avoid doctrine/dbal dependency by using raw SQL.
        DB::statement('ALTER TABLE `products` MODIFY `image_url` LONGTEXT NULL');
    }

    public function down(): void
    {
        if (!Schema::hasTable('products') || !Schema::hasColumn('products', 'image_url')) {
            return;
        }

        DB::statement('ALTER TABLE `products` MODIFY `image_url` VARCHAR(255) NULL');
    }
};
