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
        Schema::table('orders', function (Blueprint $table) {
            // Drop old columns we don't need anymore
            $table->dropForeign(['product_id']);
            $table->dropColumn(['product_id', 'quantity', 'order_number', 'order_date']);

            // Add new columns for checkout
            $table->string('name')->after('user_id');
            $table->string('email')->after('name');
            $table->string('phone')->after('email');
            $table->text('address')->after('phone');
            $table->string('city')->after('address');
            $table->string('zip_code')->after('city');
            $table->string('country')->after('zip_code');
            $table->string('payment_method')->after('country');
            $table->text('payment_details')->nullable()->after('payment_method');
            $table->text('order_notes')->nullable()->after('payment_details');

            // Rename and add financial columns
            $table->renameColumn('total_amount', 'subtotal');
            $table->decimal('shipping', 10, 2)->default(0)->after('subtotal');
            $table->decimal('tax', 10, 2)->default(0)->after('shipping');
            $table->decimal('total', 10, 2)->after('tax');

            // Modify user_id to be nullable for guest checkout
            $table->dropForeign(['user_id']);
            $table->unsignedBigInteger('user_id')->nullable()->change();
            $table->foreign('user_id')->references('id')->on('users')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            // Reverse the changes
            $table->dropForeign(['user_id']);
            $table->dropColumn([
                'name', 'email', 'phone', 'address', 'city', 
                'zip_code', 'country', 'payment_method', 
                'payment_details', 'order_notes', 'shipping', 'tax', 'total'
            ]);

            // Restore old columns
            $table->renameColumn('subtotal', 'total_amount');
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->integer('quantity')->default(1);
            $table->string('order_number')->unique();
            $table->timestamp('order_date')->useCurrent();

            // Restore user_id foreign key
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
        });
    }
};
