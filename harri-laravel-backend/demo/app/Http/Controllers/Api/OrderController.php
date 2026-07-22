<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use Illuminate\Routing\Controller as BaseController;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;

class OrderController extends BaseController
{
    private function mapOrderToFrontend(Order $order, $items = null)
    {
        $items = $items ?? OrderItem::where('order_id', $order->id)
            ->with('product')
            ->get();

        $customerNote = null;

        // Fallback for legacy data: if there are no order_items rows,
        // try to parse structured items from order_notes JSON.
        if (!empty($order->order_notes)) {
            $decoded = json_decode($order->order_notes, true);

            if (is_array($decoded) && isset($decoded['customer_notes'])) {
                $customerNote = $decoded['customer_notes'];
            }

            if ($items->isEmpty() && is_array($decoded)) {
                $legacyItems = [];

                // Some formats may store items under an "items" key.
                $rows = isset($decoded['items']) && is_array($decoded['items'])
                    ? $decoded['items']
                    : $decoded;

                foreach ($rows as $row) {
                    if (!is_array($row)) {
                        continue;
                    }

                    $qty = (int)($row['orderQuantity'] ?? ($row['qty'] ?? ($row['quantity'] ?? 1)));
                    $price = (float)($row['price'] ?? 0);

                    $legacyItems[] = (object) [
                        'product_id' => $row['id'] ?? ($row['product_id'] ?? null),
                        'quantity'   => $qty,
                        'unit_price' => $price,
                        'line_total' => $price * $qty,
                        // no related Product model here
                        'product'    => null,
                        'title'      => $row['title'] ?? ('Product #' . ($row['id'] ?? '')), 
                    ];
                }

                $items = collect($legacyItems);
            }
        }

        $cart = $items->map(function ($it) {
            /** @var OrderItem $it */
            $product = $it->product ?? null;
            return [
                '_id' => (string)($product?->id ?? $it->product_id ?? ''),
                'sku' => (string)($product?->id ?? $it->product_id ?? ''),
                'title' => $product?->name ?? ($it->title ?? ('Product #' . ($it->product_id ?? ''))),
                'parent' => '',
                'children' => '',
                'tags' => [],
                'image' => $product?->image_url ?? '',
                'originalPrice' => (float)($it->unit_price),
                'price' => (float)($it->unit_price),
                'relatedImages' => [],
                'description' => '',
                'orderQuantity' => (int)$it->quantity,
                'brand' => [ 'name' => $product?->brand ?? '', 'id' => (string)($product?->id ?? $it->product_id ?? '') ],
                'category' => [ 'name' => '', 'id' => '' ],
                'unit' => 'pc',
                'quantity' => (int)$it->quantity,
                'colors' => [],
                'type' => '',
                'itemInfo' => '',
                'status' => 'active',
            ];
        });

        return [
            '_id' => (string)$order->id,
            'user' => [
                '_id' => (string)($order->user_id ?? ''),
                'name' => $order->name,
                'email' => $order->email,
                'role' => 'customer',
                'status' => 'active',
                'createdAt' => optional($order->created_at)->toISOString() ?? now()->toISOString(),
                'updatedAt' => optional($order->updated_at)->toISOString() ?? optional($order->created_at)->toISOString() ?? now()->toISOString(),
            ],
            'cart' => $cart,
            'name' => $order->name,
            'address' => $order->address,
            'email' => $order->email,
            'contact' => $order->phone,
            'city' => $order->city,
            'country' => $order->country,
            'zipCode' => $order->zip_code,
            'subTotal' => (float)$order->subtotal,
            'shippingCost' => (float)$order->shipping,
            'discount' => 0,
            'totalAmount' => (float)$order->total,
            'shippingOption' => 'standard',
            'paymentMethod' => $order->payment_method,
            'orderNote' => $customerNote ?? $order->order_notes,
            'invoice' => (int)$order->id,
            'status' => $order->status ?? 'pending',
            'createdAt' => optional($order->created_at)->toISOString() ?? now()->toISOString(),
            'updatedAt' => optional($order->updated_at)->toISOString() ?? optional($order->created_at)->toISOString() ?? now()->toISOString(),
        ];
    }

    // GET /api/order/orders
    public function index(Request $request)
    {
        $query = Order::query();

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }
        if ($request->filled('search')) {
            $s = $request->string('search');
            $query->where(function ($q) use ($s) {
                $q->where('id', 'like', "%$s%")
                  ->orWhere('name', 'like', "%$s%")
                  ->orWhere('email', 'like', "%$s%")
                  ->orWhere('city', 'like', "%$s%")
                  ->orWhere('country', 'like', "%$s%")
                  ->orWhere('zip_code', 'like', "%$s%");
            });
        }
        if ($request->filled('startDate')) {
            $query->whereDate('created_at', '>=', $request->date('startDate'));
        }
        if ($request->filled('endDate')) {
            $query->whereDate('created_at', '<=', $request->date('endDate'));
        }

        $sortBy = $request->get('sortBy', 'created_at');
        $sortOrder = $request->get('sortOrder', 'desc');
        if (!in_array($sortBy, ['id','created_at','total','status','name'])) {
            $sortBy = 'created_at';
        }
        if (!in_array(strtolower($sortOrder), ['asc','desc'])) {
            $sortOrder = 'desc';
        }
        $query->orderBy($sortBy, $sortOrder);

        $orders = $query->get();

        // Eager load items for all orders to minimize queries
        $itemsByOrder = OrderItem::whereIn('order_id', $orders->pluck('id'))
            ->with('product')
            ->get()
            ->groupBy('order_id');

        $data = $orders->map(function ($order) use ($itemsByOrder) {
            $items = $itemsByOrder->get($order->id, collect());
            return $this->mapOrderToFrontend($order, $items);
        })->values();

        return response()->json([
            'success' => true,
            'data' => $data,
        ]);
    }

    // GET /api/order/{id}
    public function show($id)
    {
        $order = Order::find($id);
        if (!$order) {
            return response()->json(['message' => 'Not found'], 404);
        }
        $items = OrderItem::where('order_id', $order->id)->with('product')->get();
        $mapped = $this->mapOrderToFrontend($order, $items);
        return response()->json($mapped);
    }

    // PATCH /api/order/update-status/{id}
    public function updateStatus($id, Request $request)
    {
        $validator = Validator::make($request->all(), [
            'status' => 'required|string|in:pending,processing,delivered,cancel'
        ]);
        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $order = Order::find($id);
        if (!$order) {
            return response()->json(['success' => false, 'message' => 'Order not found'], 404);
        }
        $order->status = $request->input('status');
        $order->save();
        return response()->json([
            'success' => true,
            'message' => 'Order status updated successfully',
        ]);
    }

    // PATCH /api/order/bulk-status
    public function bulkStatus(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'ids' => 'required|array|min:1',
            'ids.*' => 'integer',
            'status' => 'required|string|in:pending,processing,delivered,cancel',
        ]);
        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }
        $updated = Order::whereIn('id', $request->input('ids'))
            ->update(['status' => $request->input('status')]);
        return response()->json([
            'success' => true,
            'message' => "Updated {$updated} orders",
        ]);
    }

    // DELETE /api/order/bulk-delete
    public function bulkDelete(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'ids' => 'required|array|min:1',
            'ids.*' => 'integer',
        ]);
        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $ids = $request->input('ids');
        DB::transaction(function () use ($ids) {
            OrderItem::whereIn('order_id', $ids)->delete();
            Order::whereIn('id', $ids)->delete();
        });

        return response()->json([
            'success' => true,
            'message' => 'Orders deleted successfully',
        ]);
    }

    public function recent()
    {
        $orders = Order::query()
            ->orderByDesc('created_at')
            ->limit(10)
            ->get();
        
        return response()->json([
            'success' => true,
            'data' => $orders
        ]);
    }
}
