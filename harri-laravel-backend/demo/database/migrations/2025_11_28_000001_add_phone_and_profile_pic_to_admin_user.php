<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('admin_user', function (Blueprint $table) {
            if (!Schema::hasColumn('admin_user', 'phone')) {
                $table->string('phone', 20)->nullable()->after('email');
            }
            if (!Schema::hasColumn('admin_user', 'profile_pic')) {
                $table->string('profile_pic', 512)->nullable()->after('full_name');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('admin_user', function (Blueprint $table) {
            if (Schema::hasColumn('admin_user', 'phone')) {
                $table->dropColumn('phone');
            }
            if (Schema::hasColumn('admin_user', 'profile_pic')) {
                $table->dropColumn('profile_pic');
            }
        });
    }
};
