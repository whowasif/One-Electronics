<?php

namespace App\Http\Controllers\Api;

use Illuminate\Routing\Controller as BaseController;
use Illuminate\Http\Request;
use App\Models\Media;
use Illuminate\Support\Facades\DB;

class MediaController extends BaseController
{
    /**
     * Get all media with optional type filtering
     */
    public function index(Request $request)
    {
        try {
            $query = Media::query()->orderBy('date', 'desc');
            
            // Filter by media type if provided
            if ($request->has('type') && $request->type !== '' && $request->type !== 'All') {
                $query->where('media_type', $request->type);
            }
            
            $media = $query->get();
            
            return response()->json([
                'success' => true,
                'data' => $media,
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch media: ' . $e->getMessage(),
            ], 500);
        }
    }
    
    /**
     * Get all unique media types
     */
    public function types()
    {
        try {
            $types = DB::table('media')
                ->select('media_type')
                ->distinct()
                ->whereNotNull('media_type')
                ->orderBy('media_type')
                ->pluck('media_type');
            
            return response()->json([
                'success' => true,
                'data' => $types,
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch media types: ' . $e->getMessage(),
            ], 500);
        }
    }
    
    /**
     * Get featured media
     */
    public function featured()
    {
        try {
            $featured = Media::where('featured', true)
                ->orderBy('date', 'desc')
                ->get();
            
            return response()->json([
                'success' => true,
                'data' => $featured,
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch featured media: ' . $e->getMessage(),
            ], 500);
        }
    }
    
    /**
     * Get single media item by ID
     */
    public function show($id)
    {
        try {
            $media = Media::findOrFail($id);
            
            return response()->json([
                'success' => true,
                'data' => $media,
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Media not found: ' . $e->getMessage(),
            ], 404);
        }
    }

    /**
     * Store a new media item (admin protected)
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'media_type' => 'required|string|max:100',
            'date' => 'nullable|date',
            'title' => 'required|string|max:255',
            'short_details' => 'nullable|string',
            'full_news' => 'nullable|string',
            'featured' => 'nullable',
            'image' => 'nullable|string|max:512',
            'image_public_id' => 'nullable|string|max:255',
        ]);
        // Normalize featured to boolean
        if (array_key_exists('featured', $data)) {
            $data['featured'] = filter_var($data['featured'], FILTER_VALIDATE_BOOL);
        }
        // If DB column `date` is NOT NULL, ensure we set a value
        if (empty($data['date'])) {
            $data['date'] = now()->toDateString();
        }
        try {
            $item = Media::create($data);
            return response()->json([
                'success' => true,
                'data' => $item,
                'message' => 'Media created'
            ], 201);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to create media: '.$e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update an existing media item (admin protected)
     */
    public function update(Request $request, $id)
    {
        $media = Media::findOrFail($id);
        $data = $request->validate([
            'media_type' => 'sometimes|required|string|max:100',
            'date' => 'nullable|date',
            'title' => 'sometimes|required|string|max:255',
            'short_details' => 'nullable|string',
            'full_news' => 'nullable|string',
            'featured' => 'nullable',
            'image' => 'nullable|string|max:512',
            'image_public_id' => 'nullable|string|max:255',
        ]);
        if (array_key_exists('featured', $data)) {
            $data['featured'] = filter_var($data['featured'], FILTER_VALIDATE_BOOL);
        }
        try {
            $media->update($data);
            return response()->json([
                'success' => true,
                'data' => $media,
                'message' => 'Media updated'
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update media: '.$e->getMessage(),
            ], 500);
        }
    }

    /**
     * Delete media item (admin protected)
     */
    public function destroy($id)
    {
        $media = Media::findOrFail($id);
        try {
            $media->delete();
            return response()->json([
                'success' => true,
                'message' => 'Media deleted'
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete media: '.$e->getMessage(),
            ], 500);
        }
    }
}
