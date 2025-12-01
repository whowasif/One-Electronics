<?php

namespace App\Http\Controllers\Api;

use Illuminate\Routing\Controller as BaseController;
use App\Models\HomepageImage;
use Illuminate\Http\Request;

class HomepageImageController extends BaseController
{
    public function index()
    {
        return response()->json(HomepageImage::query()->orderBy('display_order')->get());
    }

    public function update(Request $request, $id)
    {
        $record = HomepageImage::findOrFail($id);
        $data = $request->validate([
            'image_url' => 'sometimes|required|string|max:512',
            'alt_text' => 'nullable|string|max:255',
            'title' => 'nullable|string|max:255',
            'subtitle' => 'nullable|string|max:255',
            'button_text' => 'nullable|string|max:255',
            'button_link' => 'nullable|string|max:255',
            'display_order' => 'sometimes|integer|min:1',
            'visible' => 'sometimes|boolean',
        ]);
        $record->update($data);
        return response()->json($record);
    }
}
