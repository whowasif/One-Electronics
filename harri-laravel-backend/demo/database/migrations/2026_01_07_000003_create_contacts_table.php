<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasTable('contacts')) {
            return;
        }

        Schema::create('contacts', function (Blueprint $table) {
            $table->id();
            $table->string('head_quarter', 500)->nullable();
            $table->string('factory', 500)->nullable();
            $table->string('emails', 500)->nullable();
            $table->string('phones', 500)->nullable();
            $table->text('business_hours')->nullable();
            $table->string('address_coordinate', 255)->nullable();
            $table->string('insta', 255)->nullable();
            $table->string('fb', 255)->nullable();
            $table->string('youtube', 255)->nullable();
            $table->string('linkedin', 255)->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('contacts');
    }
};
