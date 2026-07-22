<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use Illuminate\Routing\Controller as BaseController;
use Illuminate\Support\Facades\Validator;
use App\Models\Contact;
use App\Models\Message;

class ContactController extends BaseController
{
    /**
     * Get the latest contact information
     * 
     * GET /api/contact
     */
    public function index()
    {
        $contact = Contact::query()->orderByDesc('id')->first();
        
        // Return 200 with null data if no contact info exists; don't 404
        return response()->json([
            'success' => true,
            'data' => $contact
        ]);
    }

    /**
     * Store a new contact message
     * 
     * POST /api/contact
     */
    public function store(Request $request)
    {
        // Validate input
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'subject' => 'nullable|string|max:255',
            'message' => 'required|string|max:5000',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            // Insert into messages table using prepared statements via Eloquent
            $message = Message::create([
                'name' => $request->input('name'),
                'email' => $request->input('email'),
                'subject' => $request->input('subject'),
                'message' => $request->input('message'),
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Message sent successfully',
                'data' => [
                    'id' => $message->id,
                    'name' => $message->name,
                ]
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to send message',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Upsert site contact information (admin only)
     */
    public function upsert(Request $request)
    {
        // Admin forms often submit empty strings for optional fields.
        // Normalize those to null so `nullable|url` etc. doesn't fail.
        $nullableFields = [
            'head_quarter',
            'factory',
            'emails',
            'phones',
            'business_hours',
            'address_coordinate',
            'insta',
            'fb',
            'youtube',
            'linkedin',
            'whatsapp',
        ];

        foreach ($nullableFields as $field) {
            if ($request->has($field) && $request->input($field) === '') {
                $request->merge([$field => null]);
            }
        }

        $data = $request->validate([
            'head_quarter' => 'nullable|string|max:500',
            'factory' => 'nullable|string|max:500',
            'emails' => 'nullable|string|max:500',
            'phones' => 'nullable|string|max:500',
            'business_hours' => 'nullable|string|max:5000',
            'address_coordinate' => 'nullable|string|max:5000',
            'insta' => 'nullable|url|max:255',
            'fb' => 'nullable|url|max:255',
            'youtube' => 'nullable|url|max:255',
            'linkedin' => 'nullable|url|max:255',
            // WhatsApp can be either a phone number (+8801...) or a wa.me / WhatsApp URL.
            'whatsapp' => 'nullable|string|max:255',
        ]);
        
        $contact = Contact::query()->orderByDesc('id')->first();
        if ($contact) {
            $contact->update($data);
        } else {
            $contact = Contact::create($data);
        }
        return response()->json(['success'=>true,'data'=>$contact,'message'=>'Contact info saved']);
    }

    /**
     * Delete a message (admin only)
     */
    public function destroyMessage($id)
    {
        $msg = Message::findOrFail($id);
        $msg->delete();
        return response()->json(['success'=>true,'message'=>'Message deleted']);
    }
}
