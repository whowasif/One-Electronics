<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // This migration previously added columns to plural table; legacy schema now uses singular 'coupon'.
        // Only apply if singular table exists. Product scope, logo, start_date are deprecated for now.
        if (!Schema::hasTable('coupon')) {
            return;
        }
        Schema::table('coupon', function (Blueprint $table) {
            if (!Schema::hasColumn('coupon', 'minimum_amount')) {
                $table->decimal('minimum_amount', 10, 2)->default(0)->after('active');
            }
        });
    }

    public function down(): void
    {
        if (!Schema::hasTable('coupon')) {
            return;
        }
        Schema::table('coupon', function (Blueprint $table) {
            if (Schema::hasColumn('coupon', 'minimum_amount')) {
                $table->dropColumn('minimum_amount');
            }
        });
    }
};
