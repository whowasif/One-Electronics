<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasTable('media')) {
            return;
        }

        Schema::create('media', function (Blueprint $table) {
            $table->id();
            $table->string('media_type', 100)->nullable();
            $table->date('date')->nullable();
            $table->string('title', 255);
            $table->text('short_details')->nullable();
            $table->longText('full_news')->nullable();
            $table->boolean('featured')->default(false);
            $table->string('image', 512)->nullable();
            $table->string('image_public_id', 255)->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('media');
    }
};
