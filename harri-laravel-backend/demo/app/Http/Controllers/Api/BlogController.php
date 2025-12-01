<?php

namespace App\Http\Controllers\Api;

use Illuminate\Routing\Controller as BaseController;
use App\Models\Blog;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;

class BlogController extends BaseController
{
    /**
     * Get all blogs with optional type filtering
     */
    public function index(Request $request)
    {
        try {
            $query = Blog::query()->orderBy('date', 'desc');
            
            // Filter by blog type if provided
            if ($request->has('type') && $request->type !== '' && $request->type !== 'All') {
                $query->where('blog_type', $request->type);
            }
            
            $blogs = $query->get();
            
            return response()->json([
                'success' => true,
                'data' => $blogs,
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch blogs: ' . $e->getMessage(),
            ], 500);
        }
    }
    
    /**
     * Get all unique blog types
     */
    public function types()
    {
        try {
            $types = DB::table('blog')
                ->select('blog_type')
                ->distinct()
                ->whereNotNull('blog_type')
                ->orderBy('blog_type')
                ->pluck('blog_type');
            
            return response()->json([
                'success' => true,
                'data' => $types,
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch blog types: ' . $e->getMessage(),
            ], 500);
        }
    }
    
    /**
     * Get featured blogs
     */
    public function featured()
    {
        try {
            $featured = Blog::where('featured', true)
                ->orderBy('date', 'desc')
                ->get();
            
            return response()->json([
                'success' => true,
                'data' => $featured,
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch featured blogs: ' . $e->getMessage(),
            ], 500);
        }
    }
    
    /**
     * Get single blog by ID
     */
    public function show($id)
    {
        try {
            $blog = Blog::findOrFail($id);
            
            return response()->json([
                'success' => true,
                'data' => $blog,
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Blog not found: ' . $e->getMessage(),
            ], 404);
        }
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'blog_type' => 'nullable|string|max:255',
            'short_details' => 'nullable|string',
            'full_blog' => 'nullable|string',
            'featured' => 'nullable|boolean',
            'picture' => 'nullable|string|max:512',
            'picture_public_id' => 'nullable|string|max:512',
            'date' => 'nullable|date',
            'duration' => 'nullable|string|max:255',
        ]);
        
        // Normalize featured to boolean
        if (isset($data['featured'])) {
            $data['featured'] = (bool) $data['featured'];
        }
        
        // Default date to today if not provided
        if (empty($data['date'])) {
            $data['date'] = now()->format('Y-m-d');
        }
        
        $blog = Blog::create($data);
        return response()->json($blog, 201);
    }

    public function update(Request $request, $id)
    {
        $blog = Blog::findOrFail($id);
        $data = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'blog_type' => 'nullable|string|max:255',
            'short_details' => 'nullable|string',
            'full_blog' => 'nullable|string',
            'featured' => 'nullable|boolean',
            'picture' => 'nullable|string|max:512',
            'picture_public_id' => 'nullable|string|max:512',
            'date' => 'nullable|date',
            'duration' => 'nullable|string|max:255',
        ]);
        
        // Normalize featured to boolean
        if (isset($data['featured'])) {
            $data['featured'] = (bool) $data['featured'];
        }
        
        // Default date to today if not provided and it's empty
        if (array_key_exists('date', $data) && empty($data['date'])) {
            $data['date'] = now()->format('Y-m-d');
        }
        
        $blog->update($data);
        return response()->json($blog);
    }

    public function destroy($id)
    {
        $blog = Blog::findOrFail($id);
        try {
            // Attempt Cloudinary deletion if we have a public_id
            $publicId = $blog->picture_public_id ?? null;
            if ($publicId) {
                try {
                    $client = new \Cloudinary\Cloudinary([
                        'cloud' => [
                            'cloud_name' => config('cloudinary.cloud_name'),
                            'api_key' => config('cloudinary.api_key'),
                            'api_secret' => config('cloudinary.api_secret'),
                        ],
                        'url' => [
                            'secure' => config('cloudinary.secure', true),
                        ],
                    ]);
                    $res = $client->uploadApi()->destroy($publicId);
                    \Log::info('Blog.cloudinary.destroy', ['id' => $id, 'public_id' => $publicId, 'result' => $res]);
                } catch (\Throwable $ce) {
                    \Log::error('Blog.cloudinary.delete_failed', ['id' => $id, 'error' => $ce->getMessage()]);
                }
            } else {
                \Log::info('Blog.cloudinary.skip', ['id' => $id, 'reason' => 'no_public_id']);
            }
        } finally {
            $blog->delete();
        }
        return response()->json(['success'=>true]);
    }
}
