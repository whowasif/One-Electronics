<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\AnalyticsEvent;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        try {
            // Summary cards
            $completedStatuses = ['paid', 'completed', 'delivered'];
            $deliveredStatuses = ['delivered'];

            // Capture distinct statuses for diagnostics
            $distinctStatuses = DB::table('orders')->select('status')->groupBy('status')->pluck('status')->toArray();

            // Case-insensitive revenue calculations (some rows may have capitalized statuses)
            // totalRevenue = paid/completed/delivered (legacy)
            // deliveredRevenue = delivered only (requested as "Sales")
            $totalRevenue = (float) DB::table('orders')
                ->whereIn(DB::raw('LOWER(status)'), array_map('strtolower', $completedStatuses))
                ->sum('total');

            $deliveredRevenue = (float) DB::table('orders')
                ->whereIn(DB::raw('LOWER(status)'), array_map('strtolower', $deliveredStatuses))
                ->sum('total');

            $totalOrders = (int) DB::table('orders')->count();

            $pendingOrders = (int) DB::table('orders')
                ->where('status', 'pending')
                ->count();

            $totalCustomers = (int) DB::table('orders')
                ->distinct('email')
                ->count('email');

            // Catalog/inventory metrics
            $totalProducts = (int) DB::table('products')->count();
            $totalStockUnits = (int) DB::table('products')->sum('stock');

            $productsByCategory = DB::table('products as p')
                ->leftJoin('product_category as c', 'c.id', '=', 'p.category_id')
                ->select([
                    DB::raw('COALESCE(c.id, 0) as category_id'),
                    DB::raw('COALESCE(c.name, "Uncategorized") as category_name'),
                    DB::raw('COUNT(*) as product_count'),
                    DB::raw('COALESCE(SUM(p.stock), 0) as stock_units'),
                ])
                ->groupBy(DB::raw('COALESCE(c.id, 0)'), DB::raw('COALESCE(c.name, "Uncategorized")'))
                ->orderByDesc('product_count')
                ->get()
                ->map(fn($r) => [
                    'category_id' => (int) $r->category_id,
                    'category_name' => (string) $r->category_name,
                    'product_count' => (int) $r->product_count,
                    'stock_units' => (int) $r->stock_units,
                ]);

            // Best selling products (top 5 by ordered quantity)
            $bestSellingProducts = DB::table('order_items as oi')
                ->join('products as p', 'p.id', '=', 'oi.product_id')
                ->select('p.id', 'p.name', DB::raw('SUM(oi.quantity) as total_qty'))
                ->groupBy('p.id', 'p.name')
                ->orderByDesc('total_qty')
                ->limit(5)
                ->get()
                ->map(fn($r) => [
                    'id' => (int) $r->id,
                    'name' => (string) $r->name,
                    'total_qty' => (int) $r->total_qty,
                ]);

            // Show low-stock first so admin can act quickly (top 10)
            $stockByProduct = DB::table('products as p')
                ->leftJoin('product_category as c', 'c.id', '=', 'p.category_id')
                ->select([
                    'p.id',
                    'p.name',
                    'p.stock',
                    DB::raw('COALESCE(c.name, "Uncategorized") as category_name'),
                ])
                ->orderBy('p.stock', 'asc')
                ->orderBy('p.id', 'asc')
                ->limit(10)
                ->get()
                ->map(fn($r) => [
                    'id' => (int) $r->id,
                    'name' => (string) $r->name,
                    'stock' => (int) $r->stock,
                    'category_name' => (string) $r->category_name,
                ]);

            // Best selling product by quantity (no risky column selection)
            $bestSellingRaw = DB::table('order_items as oi')
                ->select('oi.product_id as id', DB::raw('SUM(oi.quantity) as total_qty'))
                ->groupBy('oi.product_id')
                ->orderByDesc('total_qty')
                ->limit(1)
                ->first();

            $bestSelling = null;
            if ($bestSellingRaw) {
                $nameColumn = null;
                foreach (['title', 'name', 'product_name'] as $col) {
                    if (Schema::hasColumn('products', $col)) { $nameColumn = $col; break; }
                }
                $productTitle = null;
                if ($nameColumn) {
                    $row = DB::table('products')->select($nameColumn)->where('id', $bestSellingRaw->id)->first();
                    if ($row) { $productTitle = $row->{$nameColumn}; }
                }
                $bestSelling = (object) [
                    'id' => $bestSellingRaw->id,
                    'title' => $productTitle,
                    'total_qty' => (int) $bestSellingRaw->total_qty,
                ];
            }

            // Charts - orders per day (last 30 days)
            // count = all orders per day
            // revenue = delivered-only revenue per day (requested "Sales")
            $ordersPerDayRaw = DB::table('orders')
                ->select([
                    DB::raw('DATE(created_at) as date'),
                    DB::raw('COUNT(*) as count'),
                    DB::raw("SUM(CASE WHEN LOWER(status) = 'delivered' THEN total ELSE 0 END) as revenue")
                ])
                ->where('created_at', '>=', now()->subDays(30))
                ->groupBy(DB::raw('DATE(created_at)'))
                ->orderBy('date', 'asc')
                ->get();

        // Normalize to include all last 30 days
        $days = collect();
        for ($i = 29; $i >= 0; $i--) {
            $days->push(now()->subDays($i)->toDateString());
        }
        $ordersPerDayMap = $ordersPerDayRaw->keyBy('date');
        $ordersPerDay = $days->map(function ($d) use ($ordersPerDayMap) {
            $row = $ordersPerDayMap->get($d);
            return [
                'date' => $d,
                'count' => $row ? (int) $row->count : 0,
                'revenue' => $row ? (float) $row->revenue : 0.0,
            ];
        })->values();

        $revenueByPaymentMethod = DB::table('orders')
            ->select('payment_method', DB::raw('SUM(total) as revenue'))
            ->whereIn(DB::raw('LOWER(status)'), array_map('strtolower', $deliveredStatuses))
            ->groupBy('payment_method')
            ->orderByDesc('revenue')
            ->get()
            ->map(fn($r) => [
                'payment_method' => $r->payment_method,
                'revenue' => (float) $r->revenue,
            ]);

        $ordersByStatus = DB::table('orders')
            ->select('status', DB::raw('COUNT(*) as count'))
            ->groupBy('status')
            ->get()
            ->map(fn($r) => [
                'status' => $r->status,
                'count' => (int) $r->count,
            ]);

        // Recent orders
        $recentOrders = DB::table('orders')
            ->select('id', 'name', 'email', 'total', 'status', 'created_at', 'payment_method')
            ->orderByDesc('created_at')
            ->limit(10)
            ->get()
            ->map(function ($o) {
                return [
                    '_id' => (string) $o->id,
                    'name' => $o->name,
                    'email' => $o->email,
                    'totalAmount' => (float) $o->total,
                    'status' => $o->status,
                    'createdAt' => $o->created_at,
                    'invoice' => $o->id,
                    'paymentMethod' => $o->payment_method,
                ];
            });

        // Extra computed diagnostics
        $dbName = \DB::connection()->getDatabaseName();
        $orderCount = DB::table('orders')->count();
        $statusBreakdown = DB::table('orders')
            ->select('status', DB::raw('COUNT(*) as count'), DB::raw('SUM(total) as sum_total'))
            ->groupBy('status')
            ->orderBy('count','desc')
            ->get();
        $paymentBreakdown = DB::table('orders')
            ->select('payment_method', DB::raw('COUNT(*) as count'), DB::raw('SUM(total) as sum_total'))
            ->groupBy('payment_method')
            ->orderBy('count','desc')
            ->get();
        $minDate = DB::table('orders')->min('created_at');
        $maxDate = DB::table('orders')->max('created_at');
        $recentSample = DB::table('orders')->orderByDesc('created_at')->limit(5)->get();

        // Raw per-day rows (without normalization)
        $ordersPerDayRawLog = DB::table('orders')
            ->select([
                DB::raw('DATE(created_at) as date'),
                DB::raw('COUNT(*) as count'),
                DB::raw('SUM(total) as revenue')
            ])
            ->where('created_at', '>=', now()->subDays(30))
            ->groupBy(DB::raw('DATE(created_at)'))
            ->orderBy('date', 'asc')
            ->get();

        $analytics = [
            'enabled' => Schema::hasTable('analytics_events'),
            'eventsLast7d' => 0,
            'pageviewsLast7d' => 0,
            'addToCartLast7d' => 0,
            'topPaths' => [],
            'topProducts' => [],
            'recentEvents' => [],
        ];

        if ($analytics['enabled']) {
            $analytics['eventsLast7d'] = (int) DB::table('analytics_events')
                ->where('created_at', '>=', now()->subDays(7))
                ->count();

            $analytics['pageviewsLast7d'] = (int) DB::table('analytics_events')
                ->where('event_type', 'page_view')
                ->where('created_at', '>=', now()->subDays(7))
                ->count();

            $analytics['addToCartLast7d'] = (int) DB::table('analytics_events')
                ->where('event_type', 'add_to_cart')
                ->where('created_at', '>=', now()->subDays(7))
                ->count();

            $analytics['topPaths'] = DB::table('analytics_events')
                ->select('path', DB::raw('COUNT(*) as count'))
                ->whereNotNull('path')
                ->where('created_at', '>=', now()->subDays(7))
                ->groupBy('path')
                ->orderByDesc('count')
                ->limit(5)
                ->get()
                ->map(fn($r) => [
                    'path' => (string) $r->path,
                    'count' => (int) $r->count,
                ]);

            $analytics['topProducts'] = DB::table('analytics_events')
                ->select('product_id', 'product_title', 'product_sku', DB::raw('COUNT(*) as count'))
                ->whereNotNull('product_title')
                ->where('created_at', '>=', now()->subDays(30))
                ->groupBy('product_id', 'product_title', 'product_sku')
                ->orderByDesc('count')
                ->limit(5)
                ->get()
                ->map(fn($r) => [
                    'product_id' => $r->product_id,
                    'product_title' => $r->product_title,
                    'product_sku' => $r->product_sku,
                    'count' => (int) $r->count,
                ]);

            $analytics['recentEvents'] = DB::table('analytics_events')
                ->select('event_type', 'path', 'referrer', 'created_at')
                ->orderByDesc('created_at')
                ->limit(10)
                ->get()
                ->map(fn($r) => [
                    'event_type' => $r->event_type,
                    'path' => $r->path,
                    'referrer' => $r->referrer,
                    'created_at' => $r->created_at,
                ]);
        }

        // Diagnostic logging: capture computed counts to help debug zeros
        \Log::info('Dashboard metrics computed (deep)', [
            'totalRevenue' => $totalRevenue,
            'deliveredRevenue' => $deliveredRevenue,
            'totalOrders' => $totalOrders,
            'pendingOrders' => $pendingOrders,
            'totalCustomers' => $totalCustomers,
            'totalProducts' => $totalProducts,
            'totalStockUnits' => $totalStockUnits,
            'ordersPerDay_points' => count($ordersPerDay),
            'revenueByPaymentMethod_count' => count($revenueByPaymentMethod),
            'ordersByStatus_count' => count($ordersByStatus),
            'recentOrders_count' => count($recentOrders),
            'distinct_order_statuses' => $distinctStatuses,
            'completedStatuses_reference' => $completedStatuses,
            'db_name' => $dbName,
            'orders_total_count' => $orderCount,
            'orders_status_breakdown' => $statusBreakdown,
            'orders_payment_breakdown' => $paymentBreakdown,
            'orders_min_created_at' => $minDate,
            'orders_max_created_at' => $maxDate,
            'orders_recent_sample' => $recentSample,
            'orders_per_day_raw' => $ordersPerDayRawLog,
            'best_selling' => $bestSelling,
            'best_selling_products_count' => count($bestSellingProducts),
            'analytics_enabled' => $analytics['enabled'],
            'analytics_events_7d' => $analytics['eventsLast7d'],
        ]);

        return response()->json([
                'success' => true,
                'summary' => [
                    'totalRevenue' => $totalRevenue,
                    'deliveredRevenue' => $deliveredRevenue,
                    'totalOrders' => $totalOrders,
                    'pendingOrders' => $pendingOrders,
                    'totalCustomers' => $totalCustomers,
                    'totalProducts' => $totalProducts,
                    'totalStockUnits' => $totalStockUnits,
                    'bestSellingProduct' => $bestSelling ? [
                        'id' => $bestSelling->id,
                        'title' => $bestSelling->title,
                        'total_qty' => (int) $bestSelling->total_qty,
                    ] : null,
                ],
                'catalog' => [
                    'productsByCategory' => $productsByCategory,
                    'stockByProduct' => $stockByProduct,
                ],
                'charts' => [
                    'ordersPerDay' => $ordersPerDay,
                    'revenueByPaymentMethod' => $revenueByPaymentMethod,
                    'ordersByStatus' => $ordersByStatus,
                    'bestSellingProducts' => $bestSellingProducts,
                ],
                'analytics' => $analytics,
                'recentOrders' => $recentOrders,
            ]);
        } catch (\Throwable $e) {
            // Log and return empty payload to avoid frontend breakage
            \Log::error('DashboardController@index error: '.$e->getMessage(), ['trace' => $e->getTraceAsString()]);
            return response()->json([
                'success' => false,
                'summary' => [
                    'totalRevenue' => 0,
                    'deliveredRevenue' => 0,
                    'totalOrders' => 0,
                    'pendingOrders' => 0,
                    'totalCustomers' => 0,
                    'totalProducts' => 0,
                    'totalStockUnits' => 0,
                    'bestSellingProduct' => null,
                ],
                'catalog' => [
                    'productsByCategory' => [],
                    'stockByProduct' => [],
                ],
                'charts' => [
                    'ordersPerDay' => [],
                    'revenueByPaymentMethod' => [],
                    'ordersByStatus' => [],
                ],
                'analytics' => [
                    'enabled' => false,
                    'eventsLast7d' => 0,
                    'pageviewsLast7d' => 0,
                    'addToCartLast7d' => 0,
                    'topPaths' => [],
                    'topProducts' => [],
                    'recentEvents' => [],
                ],
                'recentOrders' => [],
                'message' => 'Dashboard data unavailable: ' . $e->getMessage(),
            ], 200);
        }
    }
}
