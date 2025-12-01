<?php

namespace App\Http\Controllers\Api;

use Illuminate\Routing\Controller as BaseController;
use App\Models\About;
use Illuminate\Http\Request;

class AboutController extends BaseController
{
    public function index()
    {
        return response()->json(About::query()->orderByDesc('id')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'heading' => 'nullable|string|max:255',
            'section1' => 'nullable|string',
            'section2' => 'nullable|string',
            'section3' => 'nullable|string',
            'section4' => 'nullable|string',
            'section5' => 'nullable|string',
            'image1_url' => 'nullable|string|max:512',
            'image2_url' => 'nullable|string|max:512',
            'image3_url' => 'nullable|string|max:512',
            'image4_url' => 'nullable|string|max:512',
        ]);
        $data['updated_at'] = now();
        $record = About::create($data);
        return response()->json($record,201);
    }

    public function update(Request $request, $id)
    {
        $about = About::findOrFail($id);
        $data = $request->validate([
            'heading' => 'nullable|string|max:255',
            'section1' => 'nullable|string',
            'section2' => 'nullable|string',
            'section3' => 'nullable|string',
            'section4' => 'nullable|string',
            'section5' => 'nullable|string',
            'image1_url' => 'nullable|string|max:512',
            'image2_url' => 'nullable|string|max:512',
            'image3_url' => 'nullable|string|max:512',
            'image4_url' => 'nullable|string|max:512',
        ]);
        $data['updated_at'] = now();
        $about->update($data);
        return response()->json($about);
    }

    public function destroy($id)
    {
        $about = About::findOrFail($id);
        $about->delete();
        return response()->json(['success'=>true]);
    }
}
