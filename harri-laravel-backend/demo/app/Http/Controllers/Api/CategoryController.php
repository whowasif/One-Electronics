<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use Illuminate\Routing\Controller as BaseController;
use Illuminate\Support\Facades\DB;

class CategoryController extends BaseController
{
    public function show(Request $request)
    {
        try {
            $categories = DB::table('product_category')->get();
            return response()->json(['categories' => $categories]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to fetch categories',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    public function add(Request $request)
    {
        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'description' => 'nullable|string',
                'picture' => 'nullable|string',
                'picture_public_id' => 'nullable|string',
            ]);

            $id = DB::table('product_category')->insertGetId([
                'name' => $validated['name'],
                'description' => $validated['description'] ?? null,
                'picture' => $validated['picture'] ?? null,
                'picture_public_id' => $validated['picture_public_id'] ?? null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Category created successfully',
                'id' => $id
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to create category',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    public function update(Request $request, $id)
    {
        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'description' => 'nullable|string',
                'picture' => 'nullable|string',
                'picture_public_id' => 'nullable|string',
            ]);

            $updated = DB::table('product_category')
                ->where('id', $id)
                ->update([
                    'name' => $validated['name'],
                    'description' => $validated['description'] ?? null,
                    'picture' => $validated['picture'] ?? null,
                    'picture_public_id' => $validated['picture_public_id'] ?? null,
                    'updated_at' => now(),
                ]);

            if (!$updated) {
                return response()->json(['error' => 'Category not found'], 404);
            }

            return response()->json([
                'success' => true,
                'message' => 'Category updated successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to update category',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    public function destroy($id)
    {
        try {
            // Get category first to retrieve public_id
            $category = DB::table('product_category')->where('id', $id)->first();
            
            if (!$category) {
                return response()->json(['error' => 'Category not found'], 404);
            }

            // Attempt Cloudinary deletion if we have a public_id
            if (!empty($category->picture_public_id)) {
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
                    $res = $client->uploadApi()->destroy($category->picture_public_id);
                    \Log::info('Category.cloudinary.destroy', ['id' => $id, 'public_id' => $category->picture_public_id, 'result' => $res]);
                } catch (\Throwable $ce) {
                    \Log::error('Category.cloudinary.delete_failed', ['id' => $id, 'error' => $ce->getMessage()]);
                    // Continue to delete DB row regardless
                }
            } else {
                \Log::info('Category.cloudinary.skip', ['id' => $id, 'reason' => 'no_public_id']);
            }

            // Delete any related spec template
            try {
                DB::table('category_spec_templates')->where('category_id', $id)->delete();
            } catch (\Throwable $te) {
                // ignore if table doesn't exist yet
            }

            $deleted = DB::table('product_category')->where('id', $id)->delete();

            return response()->json([
                'success' => true,
                'message' => 'Category deleted successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to delete category',
                'message' => $e->getMessage()
            ], 500);
        }
    }
}
