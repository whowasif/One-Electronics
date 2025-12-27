<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AnalyticsEvent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;

class AnalyticsEventController extends Controller
{
    public function store(Request $request)
    {
        if (!Schema::hasTable('analytics_events')) {
            return response()->json([
                'success' => false,
                'message' => 'Analytics storage not ready. Run migrations first.',
            ], 503);
        }

        $validated = $request->validate([
            'event_type' => 'required|string|max:50',
            'path' => 'nullable|string|max:1024',
            'title' => 'nullable|string|max:512',
            'referrer' => 'nullable|string|max:1024',
            'product_id' => 'nullable|string|max:64',
            'product_sku' => 'nullable|string|max:120',
            'product_title' => 'nullable|string|max:512',
            'price' => 'nullable|numeric',
            'currency' => 'nullable|string|max:12',
            'duration_ms' => 'nullable|integer',
            'session_id' => 'nullable|string|max:120',
            'utm_source' => 'nullable|string|max:120',
            'utm_medium' => 'nullable|string|max:120',
            'utm_campaign' => 'nullable|string|max:120',
            'utm_content' => 'nullable|string|max:120',
            'utm_term' => 'nullable|string|max:120',
        ]);

        AnalyticsEvent::create([
            'event_type' => $validated['event_type'],
            'path' => $validated['path'] ?? null,
            'referrer' => $validated['referrer'] ?? null,
            'product_id' => $validated['product_id'] ?? null,
            'product_sku' => $validated['product_sku'] ?? null,
            'product_title' => $validated['product_title'] ?? null,
            'price' => $validated['price'] ?? null,
            'currency' => $validated['currency'] ?? null,
            'duration_ms' => $validated['duration_ms'] ?? null,
            'session_id' => $validated['session_id'] ?? null,
            'utm_source' => $validated['utm_source'] ?? null,
            'utm_medium' => $validated['utm_medium'] ?? null,
            'utm_campaign' => $validated['utm_campaign'] ?? null,
            'utm_content' => $validated['utm_content'] ?? null,
            'utm_term' => $validated['utm_term'] ?? null,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return response()->json(['success' => true]);
    }
}
