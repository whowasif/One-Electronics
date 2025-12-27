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

    public function uploadVideo(Request $request)
    {
        if ($request->hasFile('video') && !$request->hasFile('file')) {
            $request->files->set('file', $request->file('video'));
        }

        // If a file was sent but PHP rejected it (common: upload_max_filesize / post_max_size),
        // Laravel validation will otherwise return a generic "The file failed to upload".
        $incoming = $request->file('file');
        if ($incoming && method_exists($incoming, 'isValid') && !$incoming->isValid()) {
            $errorCode = method_exists($incoming, 'getError') ? $incoming->getError() : null;
            $hint = 'Upload rejected by PHP. Check upload_max_filesize and post_max_size.';
            if ($errorCode === UPLOAD_ERR_INI_SIZE || $errorCode === UPLOAD_ERR_FORM_SIZE) {
                $hint = 'Upload too large. Increase upload_max_filesize and post_max_size (and restart the server).';
            } elseif ($errorCode === UPLOAD_ERR_PARTIAL) {
                $hint = 'Upload was partial. Try again; also check reverse proxies and timeouts.';
            } elseif ($errorCode === UPLOAD_ERR_NO_TMP_DIR) {
                $hint = 'Missing temp directory on server (UPLOAD_ERR_NO_TMP_DIR).';
            } elseif ($errorCode === UPLOAD_ERR_CANT_WRITE) {
                $hint = 'Failed to write uploaded file to disk (UPLOAD_ERR_CANT_WRITE).';
            } elseif ($errorCode === UPLOAD_ERR_EXTENSION) {
                $hint = 'A PHP extension stopped the upload (UPLOAD_ERR_EXTENSION).';
            }

            return response()->json([
                'message' => 'The file failed to upload.',
                'errors' => [
                    'file' => ['The file failed to upload.'],
                ],
                'debug' => [
                    'php_upload_max_filesize' => ini_get('upload_max_filesize'),
                    'php_post_max_size' => ini_get('post_max_size'),
                    'php_max_file_uploads' => ini_get('max_file_uploads'),
                    'file_error_code' => $errorCode,
                    'hint' => $hint,
                ],
            ], 422);
        }

        $request->validate([
            'file' => 'required|mimes:mp4,mov,avi,mkv,webm,ogg|max:51200', // 50MB
            'product_id' => 'nullable|integer|exists:products,id',
        ]);

        $filePath = $request->file('file')->getRealPath();
        $folder = config('cloudinary.upload_folder', 'products');
        $client = $this->client();

        try {
            $result = $client->uploadApi()->upload($filePath, [
                'folder' => $folder,
                'resource_type' => 'video',
                'verify' => (bool) config('cloudinary.verify_ssl', true),
            ]);
        } catch (\Exception $e) {
            \Log::error('Cloudinary video upload failed', [
                'message' => $e->getMessage(),
                'code' => $e->getCode(),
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
                $product->video_url = $url;
                $product->video_public_id = $result['public_id'] ?? null;
                $product->save();
            }
        }

        return response()->json([
            'url' => $url,
            'public_id' => $result['public_id'] ?? null,
            'duration' => $result['duration'] ?? null,
            'format' => $result['format'] ?? null,
            'resource_type' => 'video',
            'product_updated' => (bool) $product,
        ]);
    }

    public function delete(Request $request)
    {
        $request->validate([
            'public_id' => 'required|string',
            'resource_type' => 'nullable|in:image,video',
        ]);

        $client = $this->client();
        try {
            $res = $client->uploadApi()->destroy(
                $request->input('public_id'),
                ['resource_type' => $request->input('resource_type', 'image')]
            );
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Deletion failed',
                'error' => $e->getMessage(),
            ], 500);
        }

        return response()->json(['result' => $res]);
    }
}
