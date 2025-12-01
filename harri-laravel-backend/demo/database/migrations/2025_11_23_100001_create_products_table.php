<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // Skip creation if table already exists (prevents 1050 error on re-run)
        if (Schema::hasTable('products')) {
            return; // table already present; assume schema managed by later alter migrations
        }
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('description')->nullable();
            $table->unsignedBigInteger('category_id')->index();
            $table->decimal('price', 10, 2)->default(0);
            $table->string('brand')->nullable();
            $table->string('product_type')->nullable();
            $table->string('model')->nullable();
            $table->integer('stock')->default(0);
            $table->string('image_url')->nullable();
            $table->json('specs')->nullable();
            $table->string('wattage')->nullable();
            $table->string('battery_capacity')->nullable();
            $table->string('switch_type')->nullable();
            $table->string('socket_type')->nullable();
            $table->json('features')->nullable();
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_top_rated')->default(false);
            $table->boolean('is_best_selling')->default(false);
            $table->boolean('is_latest_product')->default(false);
            $table->foreignId('coupon_id')->nullable()->constrained('coupons')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
