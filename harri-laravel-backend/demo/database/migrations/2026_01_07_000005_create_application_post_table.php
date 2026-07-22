<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasTable('application_post')) {
            return;
        }

        Schema::create('application_post', function (Blueprint $table) {
            $table->id();
            $table->string('position', 255);
            $table->string('title', 255);
            $table->text('short_details')->nullable();
            $table->string('location', 255)->nullable();
            $table->string('job_type', 100)->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('application_post');
    }
};
