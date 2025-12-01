<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use Illuminate\Routing\Controller as BaseController;
use App\Models\Product;
use Cloudinary\Cloudinary;

class CloudinaryController extends BaseController
{
    private function client(): Cloudinary
    {
        return new Cloudinary([
            'cloud' => [
                'cloud_name' => config('cloudinary.cloud_name'),
                'api_key'    => config('cloudinary.api_key'),
                'api_secret' => config('cloudinary.api_secret'),
            ],
            'url' => [ 'secure' => config('cloudinary.secure', true) ]
        ]);
    }

    public function upload(Request $request)
    {
        // Support either 'file' or legacy 'image' key
        if ($request->hasFile('image') && !$request->hasFile('file')) {
            $request->files->set('file', $request->file('image'));
        }
        $request->validate([
            // accept common image types including webp/svg to avoid false negatives
            'file' => 'required|mimes:jpg,jpeg,png,webp,gif,svg|max:5120', // 5MB
            'product_id' => 'nullable|integer|exists:products,id',
        ]);

        $filePath = $request->file('file')->getRealPath();
        $folder = config('cloudinary.upload_folder', 'products');
        $client = $this->client();

        try {
            $result = $client->uploadApi()->upload($filePath, [
                'folder' => $folder,
                'resource_type' => 'image',
                // allow disabling SSL verification locally if CA bundle is missing
                'verify' => (bool) config('cloudinary.verify_ssl', true),
            ]);
        } catch (\Exception $e) {
            \Log::error('Cloudinary upload failed', [
                'message' => $e->getMessage(),
                'code' => $e->getCode(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
                'trace' => substr($e->getTraceAsString(), 0, 2000)
            ]);
            return response()->json([
                'message' => 'Upload failed',
                'error' => $e->getMessage(),
            ], 500);
        }

        $url = $result['secure_url'] ?? null;
        if (!$url) {
            return response()->json(['message' => 'Upload failed: missing URL'], 500);
        }

        $product = null;
        if ($request->filled('product_id')) {
            $product = Product::find($request->input('product_id'));
            if ($product) {
                $product->image_url = $url;
                $product->save();
            }
        }

        return response()->json([
            'url' => $url,
            'public_id' => $result['public_id'] ?? null,
            'width' => $result['width'] ?? null,
            'height' => $result['height'] ?? null,
            'format' => $result['format'] ?? null,
            'product_updated' => (bool) $product,
        ]);
    }

    public function delete(Request $request)
    {
        $request->validate([
            'public_id' => 'required|string',
        ]);

        $client = $this->client();
        try {
            $res = $client->uploadApi()->destroy($request->input('public_id'));
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Deletion failed',
                'error' => $e->getMessage(),
            ], 500);
        }

        return response()->json(['result' => $res]);
    }
}
