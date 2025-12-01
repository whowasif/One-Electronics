<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use Illuminate\Routing\Controller as BaseController;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use App\Models\Order;
use App\Models\Product;
use App\Support\OrderNumber;

class UserOrderController extends BaseController
{
    private function stubOrders($userId)
    {
        // Minimal mock orders to satisfy dashboard; replace with real model queries later
        return [
            [
                '_id' => Str::uuid()->toString(),
                'createdAt' => now()->subDays(3)->toIso8601String(),
                'updatedAt' => now()->subDays(2)->toIso8601String(),
                'paymentMethod' => 'COD',
                'name' => 'Sample Order 1',
                'user' => $userId,
                'totalAmount' => 8900,
                'status' => 'pending',
            ],
            [
                '_id' => Str::uuid()->toString(),
                'createdAt' => now()->subDays(8)->toIso8601String(),
                'updatedAt' => now()->subDays(7)->toIso8601String(),
                'paymentMethod' => 'Card',
                'name' => 'Sample Order 2',
                'user' => $userId,
                'totalAmount' => 12900,
                'status' => 'processing',
            ],
            [
                '_id' => Str::uuid()->toString(),
                'createdAt' => now()->subDays(14)->toIso8601String(),
                'updatedAt' => now()->subDays(12)->toIso8601String(),
                'paymentMethod' => 'Card',
                'name' => 'Sample Order 3',
                'user' => $userId,
                'totalAmount' => 4900,
                'status' => 'delivered',
            ],
        ];
    }

    public function ordersByUser(Request $request)
    {
        $user = $request->user();
        $orders = $this->stubOrders($user?->id ?? 'u1');
        $pending = collect($orders)->where('status','pending')->count();
        $processing = collect($orders)->where('status','processing')->count();
        $delivered = collect($orders)->where('status','delivered')->count();
        return response()->json([
            'orders' => $orders,
            'pending' => $pending,
            'processing' => $processing,
            'delivered' => $delivered,
            'totalDoc' => count($orders),
        ]);
    }

    public function single($id, Request $request)
    {
        $user = $request->user();
        $orders = $this->stubOrders($user?->id ?? 'u1');
        $order = collect($orders)->firstWhere('_id', $id);
        if(!$order){
            return response()->json(['message' => 'Not found'], 404);
        }
        return response()->json([
            'success' => true,
            'order' => $order,
        ]);
    }

    /**
     * Create a new order with items
     * 
     * POST /api/orders
     * 
     * Creates a single order record with all items stored as JSON in order_notes
     */
    public function createOrder(Request $request)
    {
        // Validation
        $validator = Validator::make($request->all(), [
            'customer.fullName' => 'required|string|max:255',
            'customer.email' => 'required|email|max:255',
            'customer.phone' => 'required|string|max:20',
            'customer.address' => 'required|string|max:500',
            'customer.city' => 'required|string|max:100',
            'customer.zipCode' => 'required|string|max:20',
            'customer.country' => 'required|string|max:100',
            'customer.paymentMethod' => 'required|string|max:50',
            'customer.notes' => 'nullable|string|max:1000',
            'items' => 'required|array|min:1',
            'items.*.id' => 'required|integer',
            'items.*.orderQuantity' => 'required|integer|min:1',
            'items.*.price' => 'required|numeric|min:0',
            'subtotal' => 'required|numeric|min:0',
            'shipping' => 'required|numeric|min:0',
            'tax' => 'required|numeric|min:0',
            'total' => 'required|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            DB::beginTransaction();

            $customer = $request->input('customer');
            $items = $request->input('items');
            
            // Validate all products exist
            foreach ($items as $item) {
                $product = Product::find($item['id']);
                if (!$product) {
                    DB::rollBack();
                    return response()->json([
                        'success' => false,
                        'message' => "Product with ID {$item['id']} not found"
                    ], 404);
                }
            }
            
            // Store items as JSON in order_notes along with customer notes
            $orderNotes = json_encode([
                'items' => $items,
                'customer_notes' => $customer['notes'] ?? '',
            ]);
            
            // Create single order record
            $order = Order::create([
                'name' => $customer['fullName'],
                'email' => $customer['email'],
                'phone' => $customer['phone'],
                'address' => $customer['address'],
                'city' => $customer['city'],
                'zip_code' => $customer['zipCode'],
                'country' => $customer['country'],
                'payment_method' => $customer['paymentMethod'],
                'payment_details' => null,
                'order_notes' => $orderNotes,
                'subtotal' => $request->input('subtotal'),
                'shipping' => $request->input('shipping'),
                'tax' => $request->input('tax'),
                'total' => $request->input('total'),
            ]);

            // Generate encoded order number based on primary key id
            $orderNumber = OrderNumber::encode($order->id);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Order created successfully',
                'order' => [
                    'id' => $order->id,
                    'orderNumber' => $orderNumber,
                    'name' => $order->name,
                    'email' => $order->email,
                    'total' => $order->total,
                    'created_at' => $order->created_at,
                ],
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to create order',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Look up a single order by encoded order number.
     *
     * GET /api/orders/lookup?orderNumber=XXXX
     */
    public function lookupByOrderNumber(Request $request)
    {
        $orderNumber = $request->string('orderNumber');
        if (!$orderNumber) {
            return response()->json([
                'success' => false,
                'message' => 'Order number is required',
            ], 422);
        }

        $id = OrderNumber::decode($orderNumber);
        if (!$id) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid order number',
            ], 404);
        }

        $order = Order::find($id);
        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'Order not found',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'order' => [
                'id' => $order->id,
                'orderNumber' => $orderNumber,
                'name' => $order->name,
                'email' => $order->email,
                'total' => $order->total,
                'status' => $order->status ?? 'pending',
                'created_at' => $order->created_at,
            ],
        ]);
    }
}
