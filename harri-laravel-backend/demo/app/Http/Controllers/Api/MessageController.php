<?php

namespace App\Http\Controllers\Api;

use Illuminate\Routing\Controller as BaseController;
use App\Models\Message;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;

class MessageController extends BaseController
{
    public function index()
    {
        $messages = Message::query()->orderByDesc('created_at')->get();
        return response()->json([
            'success' => true,
            'data' => $messages
        ]);
    }

    public function store(Request $request)
    {
        // Deep debug: log raw request and environment DB snapshot (mask password)
        try {
            $raw = $request->all();
            Log::debug('Incoming /api/messages request', ['body' => $raw]);
            $envSnapshot = [
                'DB_CONNECTION' => env('DB_CONNECTION'),
                'DB_HOST' => env('DB_HOST'),
                'DB_PORT' => env('DB_PORT'),
                'DB_DATABASE' => env('DB_DATABASE'),
                'DB_USERNAME' => env('DB_USERNAME'),
                'DB_PASSWORD_present' => env('DB_PASSWORD') ? true : false,
            ];
            Log::debug('DB env snapshot (password omitted)', $envSnapshot);
            // Test DB PDO connection to capture any driver/connection errors early
            try {
                DB::connection()->getPdo();
                Log::debug('DB connection test OK');
            } catch (\Throwable $dbe) {
                Log::error('DB connection test FAILED', ['error' => $dbe->getMessage(), 'exception' => $dbe]);
            }
        } catch (\Throwable $logErr) {
            // ensure logging problems don't break request processing
            Log::error('Failed to write debug entry for incoming message', ['error' => $logErr->getMessage()]);
        }

        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'subject' => 'nullable|string|max:255',
            'message' => 'required|string',
        ]);

        $data['status'] = 'unread'; // Default status

        try {
            $record = Message::create($data);
            Log::info('Message created', ['id' => $record->id ?? null, 'data' => $data]);
            return response()->json([
                'success' => true,
                'data' => $record,
                'message' => 'Message stored successfully'
            ], 201);
        } catch (\Throwable $e) {
            // Log full error and stack
            Log::error('Failed to store message', ['error' => $e->getMessage(), 'exception' => $e]);
            // Also append a raw debug file in storage/logs for easier inspection
            try {
                $path = storage_path('logs/debug_messages.log');
                $entry = date('c') . " - Failed to store message: " . $e->getMessage() . "\n";
                $entry .= "Request payload: " . json_encode($request->all()) . "\n";
                $entry .= "Stack: " . $e->getTraceAsString() . "\n\n";
                file_put_contents($path, $entry, FILE_APPEND | LOCK_EX);
            } catch (\Throwable $fileErr) {
                Log::error('Failed to write debug_messages.log', ['error' => $fileErr->getMessage()]);
            }

            return response()->json([
                'success' => false,
                'error' => 'Unable to store message',
                'detail' => $e->getMessage()
            ], 500);
        }
    }

    public function update(Request $request, $id)
    {
        $message = Message::findOrFail($id);
        
        $data = $request->validate([
            'status' => 'nullable|in:read,unread',
        ]);

        $message->update($data);

        return response()->json([
            'success' => true,
            'data' => $message,
            'message' => 'Message updated successfully'
        ]);
    }

    public function destroy($id)
    {
        $message = Message::findOrFail($id);
        $message->delete();

        return response()->json([
            'success' => true,
            'message' => 'Message deleted successfully'
        ]);
    }

    public function recent()
    {
        $messages = Message::query()
            ->orderByDesc('created_at')
            ->limit(10)
            ->get();
        
        return response()->json([
            'success' => true,
            'data' => $messages
        ]);
    }
}
