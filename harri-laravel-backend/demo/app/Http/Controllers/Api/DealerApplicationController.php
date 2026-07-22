<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use Illuminate\Routing\Controller as BaseController;
use App\Models\DealerApplication;

class DealerApplicationController extends BaseController
{
    public function index()
    {
        $applications = DealerApplication::orderBy('created_at', 'desc')->get();

        return response()->json([
            'success' => true,
            'data'    => $applications,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'full_name'         => 'required|string|max:255',
            'company_name'      => 'nullable|string|max:255',
            'email'             => 'required|email|max:255',
            'phone'             => 'nullable|string|max:50',
            'business_location' => 'nullable|string|max:255',
            'years_in_business' => 'nullable|string|max:50',
            'product_interest'  => 'nullable|string|max:255',
            'message_notes'     => 'nullable|string',
        ]);

        $record = DealerApplication::create($data);

        return response()->json([
            'success' => true,
            'data'    => $record,
            'message' => 'Dealer application saved',
        ], 201);
    }

    public function recent()
    {
        $applications = DealerApplication::query()
            ->orderByDesc('created_at')
            ->limit(10)
            ->get();
        
        return response()->json([
            'success' => true,
            'data' => $applications
        ]);
    }
}
