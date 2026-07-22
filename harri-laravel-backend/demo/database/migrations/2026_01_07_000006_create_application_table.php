<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasTable('application')) {
            return;
        }

        Schema::create('application', function (Blueprint $table) {
            $table->id();
            $table->string('name', 255);
            $table->string('email', 255);
            $table->string('phone', 50)->nullable();
            $table->string('cv', 512)->nullable();
            $table->unsignedBigInteger('application_post_id')->nullable()->index();
            $table->string('position', 255)->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('application');
    }
};
