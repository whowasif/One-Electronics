<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('admin_user', function (Blueprint $table) {
            // Ensure role column exists and normalize possible values
            if (!Schema::hasColumn('admin_user', 'role')) {
                $table->string('role')->default('moderate');
            }
        });
    }

    public function down(): void
    {
        // Do not drop role to avoid data loss; optional revert
    }
};
