<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use Illuminate\Routing\Controller as BaseController;
use App\Models\BusinessInquiry;

class BusinessInquiryController extends BaseController
{
    public function index()
    {
        $inquiries = BusinessInquiry::orderBy('created_at', 'desc')->get();

        return response()->json([
            'success' => true,
            'data'    => $inquiries,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'full_name'              => 'required|string|max:255',
            'organization'           => 'nullable|string|max:255',
            'email'                  => 'required|email|max:255',
            'phone'                  => 'nullable|string|max:50',
            'project_type'           => 'nullable|string|max:255',
            'budget_range'           => 'nullable|string|max:255',
            'timeline'               => 'nullable|string|max:255',
            'message_project_detail' => 'nullable|string',
        ]);

        $record = BusinessInquiry::create($data);

        return response()->json([
            'success' => true,
            'data'    => $record,
            'message' => 'Business inquiry saved',
        ], 201);
    }

    public function recent()
    {
        $inquiries = BusinessInquiry::query()
            ->orderByDesc('created_at')
            ->limit(10)
            ->get();
        
        return response()->json([
            'success' => true,
            'data' => $inquiries
        ]);
    }
}
