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
        Schema::create('analytics_events', function (Blueprint $table) {
            $table->id();
            $table->string('event_type', 50);
            $table->string('path')->nullable();
            $table->string('referrer')->nullable();
            $table->string('product_id', 64)->nullable();
            $table->string('product_sku', 120)->nullable();
            $table->string('product_title')->nullable();
            $table->decimal('price', 12, 2)->nullable();
            $table->string('currency', 12)->nullable();
            $table->integer('duration_ms')->nullable();
            $table->string('session_id', 120)->nullable();
            $table->string('utm_source', 120)->nullable();
            $table->string('utm_medium', 120)->nullable();
            $table->string('utm_campaign', 120)->nullable();
            $table->string('utm_content', 120)->nullable();
            $table->string('utm_term', 120)->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->timestamps();

            $table->index(['event_type']);
            $table->index(['path']);
            $table->index(['product_id']);
            $table->index(['created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('analytics_events');
    }
};
