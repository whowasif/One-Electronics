<?php

namespace App\Http\Controllers\Api;

use Illuminate\Routing\Controller as BaseController;
use App\Models\Portfolio;
use Illuminate\Http\Request;

class PortfolioController extends BaseController
{
    public function index()
    {
        return response()->json(Portfolio::query()->orderByDesc('id')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'section1' => 'nullable|string',
            'section2' => 'nullable|string',
            'section3' => 'nullable|string',
            'section4' => 'nullable|string',
            'section5' => 'nullable|string',
            'image1_url' => 'nullable|string|max:512',
            'image2_url' => 'nullable|string|max:512',
            'image3_url' => 'nullable|string|max:512',
            'image4_url' => 'nullable|string|max:512',
            'published_at' => 'nullable|date',
        ]);
        $record = Portfolio::create($data);
        return response()->json($record,201);
    }

    public function update(Request $request, $id)
    {
        $portfolio = Portfolio::findOrFail($id);
        $data = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'section1' => 'nullable|string',
            'section2' => 'nullable|string',
            'section3' => 'nullable|string',
            'section4' => 'nullable|string',
            'section5' => 'nullable|string',
            'image1_url' => 'nullable|string|max:512',
            'image2_url' => 'nullable|string|max:512',
            'image3_url' => 'nullable|string|max:512',
            'image4_url' => 'nullable|string|max:512',
            'published_at' => 'nullable|date',
        ]);
        $portfolio->update($data);
        return response()->json($portfolio);
    }

    public function destroy($id)
    {
        $portfolio = Portfolio::findOrFail($id);
        $portfolio->delete();
        return response()->json(['success'=>true]);
    }
}
