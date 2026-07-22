<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasTable('contacts') && !Schema::hasColumn('contacts', 'whatsapp')) {
            Schema::table('contacts', function (Blueprint $table) {
                $table->string('whatsapp', 255)->nullable()->after('linkedin');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('contacts') && Schema::hasColumn('contacts', 'whatsapp')) {
            Schema::table('contacts', function (Blueprint $table) {
                $table->dropColumn('whatsapp');
            });
        }
    }
};
