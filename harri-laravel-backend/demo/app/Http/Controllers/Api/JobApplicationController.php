<?php

namespace App\Http\Controllers\Api;

use Illuminate\Routing\Controller as BaseController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use CloudinaryLabs\CloudinaryLaravel\Facades\Cloudinary;
use App\Models\Application;
use Cloudinary\Configuration\Configuration;

class JobApplicationController extends BaseController
{
    /**
     * Store a job application
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'required|string|max:50',
            'cv_file' => 'required|file|mimes:pdf,doc,docx,txt|max:10240',
            'application_post_id' => 'nullable|integer', // Allow empty for talent pool
            'position' => 'nullable|string|max:255', // Allow empty for talent pool
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $data = $validator->validated();

        // Upload CV file to Cloudinary
        $uploadedFileUrl = null;
        if ($request->hasFile('cv_file') && $request->file('cv_file')->isValid()) {
            try {
                $file = $request->file('cv_file');
                $originalName = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);
                
                // Upload to Cloudinary as raw file (not image) and keep original filename
                $result = Cloudinary::upload(
                    $file->getRealPath(),
                    [
                        'resource_type' => 'raw',
                        'folder' => env('CLOUDINARY_UPLOAD_FOLDER', 'applications/cv'),
                        'use_filename' => true,
                        'unique_filename' => true,
                    ]
                );
                
                $uploadedFileUrl = $result->getSecurePath();
            } catch (\Throwable $e) {
                return response()->json([
                    'success' => false,
                    'message' => 'CV upload to Cloudinary failed: ' . $e->getMessage(),
                ], 500);
            }
        } else {
            return response()->json([
                'success' => false,
                'message' => 'CV file is required',
            ], 422);
        }

        try {
            $application = Application::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'phone' => $data['phone'],
                'cv' => $uploadedFileUrl,
                'application_post_id' => !empty($data['application_post_id']) ? (int)$data['application_post_id'] : null,
                'position' => $data['position'] ?? null,
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to save application: ' . $e->getMessage(),
            ], 500);
        }

        return response()->json([
            'success' => true,
            'message' => 'Application submitted successfully',
            'data' => [
                'application' => $application,
            ],
        ], 201);
    }
}
