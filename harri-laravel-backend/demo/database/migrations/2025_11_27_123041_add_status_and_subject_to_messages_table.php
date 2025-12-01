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
        Schema::table('messages', function (Blueprint $table) {
            // Only add columns that don't exist
            if (!Schema::hasColumn('messages', 'status')) {
                $table->string('status')->default('unread')->after('message');
            }
            if (!Schema::hasColumn('messages', 'created_at')) {
                $table->timestamps();
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('messages', function (Blueprint $table) {
            $table->dropColumn(['subject', 'status']);
            $table->dropTimestamps();
            $table->timestamp('submitted_at')->useCurrent();
            $table->string('phone')->nullable();
        });
    }
};
