<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        try {
            // Summary cards
            $completedStatuses = ['paid', 'completed', 'delivered'];

            // Capture distinct statuses for diagnostics
            $distinctStatuses = DB::table('orders')->select('status')->groupBy('status')->pluck('status')->toArray();

            // Case-insensitive revenue calculation (some rows may have capitalized statuses)
            $totalRevenue = (float) DB::table('orders')
                ->whereIn(DB::raw('LOWER(status)'), array_map('strtolower', $completedStatuses))
                ->sum('total');

            $totalOrders = (int) DB::table('orders')->count();

            $pendingOrders = (int) DB::table('orders')
                ->where('status', 'pending')
                ->count();

            $totalCustomers = (int) DB::table('orders')
                ->distinct('email')
                ->count('email');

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
            $ordersPerDayRaw = DB::table('orders')
                ->select([
                    DB::raw('DATE(created_at) as date'),
                    DB::raw('COUNT(*) as count'),
                    DB::raw('SUM(total) as revenue')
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

        // Diagnostic logging: capture computed counts to help debug zeros
        \Log::info('Dashboard metrics computed (deep)', [
            'totalRevenue' => $totalRevenue,
            'totalOrders' => $totalOrders,
            'pendingOrders' => $pendingOrders,
            'totalCustomers' => $totalCustomers,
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
        ]);

        return response()->json([
                'success' => true,
                'summary' => [
                    'totalRevenue' => $totalRevenue,
                    'totalOrders' => $totalOrders,
                    'pendingOrders' => $pendingOrders,
                    'totalCustomers' => $totalCustomers,
                    'bestSellingProduct' => $bestSelling ? [
                        'id' => $bestSelling->id,
                        'title' => $bestSelling->title,
                        'total_qty' => (int) $bestSelling->total_qty,
                    ] : null,
                ],
                'charts' => [
                    'ordersPerDay' => $ordersPerDay,
                    'revenueByPaymentMethod' => $revenueByPaymentMethod,
                    'ordersByStatus' => $ordersByStatus,
                ],
                'recentOrders' => $recentOrders,
            ]);
        } catch (\Throwable $e) {
            // Log and return empty payload to avoid frontend breakage
            \Log::error('DashboardController@index error: '.$e->getMessage(), ['trace' => $e->getTraceAsString()]);
            return response()->json([
                'success' => false,
                'summary' => [
                    'totalRevenue' => 0,
                    'totalOrders' => 0,
                    'pendingOrders' => 0,
                    'totalCustomers' => 0,
                    'bestSellingProduct' => null,
                ],
                'charts' => [
                    'ordersPerDay' => [],
                    'revenueByPaymentMethod' => [],
                    'ordersByStatus' => [],
                ],
                'recentOrders' => [],
                'message' => 'Dashboard data unavailable: ' . $e->getMessage(),
            ], 200);
        }
    }
}
