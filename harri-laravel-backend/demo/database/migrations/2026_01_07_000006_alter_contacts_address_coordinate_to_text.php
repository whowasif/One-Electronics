<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (!Schema::hasTable('contacts')) {
            return;
        }

        // Use raw SQL to avoid requiring doctrine/dbal for column changes.
        // MySQL: expand from VARCHAR(255) to TEXT.
        DB::statement('ALTER TABLE `contacts` MODIFY `address_coordinate` TEXT NULL');
    }

    public function down(): void
    {
        if (!Schema::hasTable('contacts')) {
            return;
        }

        // Best-effort rollback (may truncate data if longer than 255 chars).
        DB::statement('ALTER TABLE `contacts` MODIFY `address_coordinate` VARCHAR(255) NULL');
    }
};
