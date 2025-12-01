<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasTable('coupon')) {
            return; // existing legacy table present
        }
        Schema::create('coupon', function (Blueprint $table) {
            $table->id();
            $table->string('coupon_name');
            $table->string('coupon_type'); // percentage | fixed | free_shipping
            $table->decimal('amount', 10, 2)->default(0);
            $table->date('expire_date')->nullable();
            $table->string('coupon_code')->unique();
            $table->text('terms')->nullable();
            $table->boolean('active')->default(true);
            $table->decimal('minimum_amount', 10, 2)->default(0); // include since screenshot shows it
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('coupon');
    }
};
