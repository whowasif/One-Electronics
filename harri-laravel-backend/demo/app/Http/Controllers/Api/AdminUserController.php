<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AdminUser;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class AdminUserController extends Controller
{
    private function resolveFromToken(Request $request): ?AdminUser
    {
        $auth = $request->header('Authorization');
        if (!$auth || !str_starts_with($auth, 'Bearer ')) { return null; }
        $token = substr($auth, 7);
        $parts = explode('.', $token);
        if (count($parts) !== 3) return null;
        [$headerB64, $bodyB64, $sigB64] = $parts;
        $secret = config('app.key', 'base64:admin_dev_secret');
        $expected = base64_encode(hash_hmac('sha256', $headerB64 . '.' . $bodyB64, $secret, true));
        if (!hash_equals($expected, $sigB64)) return null;
        $payloadJson = base64_decode($bodyB64, true);
        if (!$payloadJson) return null;
        $payload = json_decode($payloadJson, true);
        if (!is_array($payload) || !isset($payload['id'])) return null;
        return AdminUser::find($payload['id']);
    }

    private function ensureManager(AdminUser $me)
    {
        if (!in_array($me->role, ['superadmin','admin'])) {
            abort(response()->json(['message' => 'Forbidden'], 403));
        }
    }

    public function index(Request $request)
    {
        $me = $this->resolveFromToken($request);
        if (!$me) return response()->json(['message' => 'Unauthorized'], 401);
        $this->ensureManager($me);

        $search = trim((string)$request->query('search', ''));
        $perPage = (int)($request->query('per_page', 10));

        $query = AdminUser::query()
            ->where('id', '!=', $me->id);

        if ($search !== '') {
            $query->where(function($q) use ($search) {
                $q->where('full_name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('username', 'like', "%{$search}%");
            });
        }

        $p = $query->orderByDesc('id')->paginate($perPage);

        return response()->json([
            'status' => true,
            'data' => $p->items(),
            'pagination' => [
                'total' => $p->total(),
                'per_page' => $p->perPage(),
                'current_page' => $p->currentPage(),
                'last_page' => $p->lastPage(),
            ],
        ]);
    }

    public function store(Request $request)
    {
        $me = $this->resolveFromToken($request);
        if (!$me) return response()->json(['message' => 'Unauthorized'], 401);
        $this->ensureManager($me);

        $validated = $request->validate([
            'username' => ['required', 'string', 'max:255', 'unique:admin_user,username'],
            'email' => ['required', 'email', 'max:255', 'unique:admin_user,email'],
            'password' => ['required', 'string', 'min:6'],
            'full_name' => ['required', 'string', 'max:255'],
            'phone' => ['nullable','string','max:20'],
            'role' => ['required', Rule::in(['superadmin', 'admin', 'moderate'])],
            'is_active' => ['sometimes', 'boolean'],
            'image' => ['nullable','string','max:512'], // Cloudinary URL if uploaded on client
            'image_public_id' => ['nullable','string','max:255'],
        ]);

        $admin = AdminUser::create([
            'username' => $validated['username'],
            'email' => $validated['email'],
            'password_hash' => $validated['password'], // mutator hashes
            'full_name' => $validated['full_name'],
            'phone' => $validated['phone'] ?? null,
            'profile_pic' => $validated['image'] ?? null,
            'role' => $validated['role'],
            'is_active' => $request->boolean('is_active', true),
            'created_at' => now()->toDateTimeString(),
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Admin created',
            'data' => $admin,
        ], 201);
    }

    public function show(Request $request, $id)
    {
        $me = $this->resolveFromToken($request);
        if (!$me) return response()->json(['message' => 'Unauthorized'], 401);
        $this->ensureManager($me);

        if ((int)$id === (int)$me->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $admin = AdminUser::findOrFail($id);

        return response()->json([
            'status' => true,
            'data' => $admin,
        ]);
    }

    public function update(Request $request, $id)
    {
        $me = $this->resolveFromToken($request);
        if (!$me) return response()->json(['message' => 'Unauthorized'], 401);
        $this->ensureManager($me);
        if ((int)$id === (int)$me->id) {
            return response()->json(['message' => 'You cannot modify your own account here'], 403);
        }

        $admin = AdminUser::findOrFail($id);

        $validated = $request->validate([
            'username' => ['sometimes', 'string', 'max:255', Rule::unique('admin_user', 'username')->ignore($admin->id)],
            'email' => ['sometimes', 'email', 'max:255', Rule::unique('admin_user', 'email')->ignore($admin->id)],
            'password' => ['nullable', 'string', 'min:6'],
            'full_name' => ['sometimes', 'string', 'max:255'],
            'phone' => ['nullable','string','max:20'],
            'role' => ['sometimes', Rule::in(['superadmin', 'admin', 'moderate'])],
            'is_active' => ['sometimes', 'boolean'],
            'image' => ['nullable','string','max:512'],
            'image_public_id' => ['nullable','string','max:255'],
        ]);

        if (isset($validated['password']) && $validated['password'] !== null) {
            $admin->password_hash = $validated['password'];
            unset($validated['password']);
        }
        if (array_key_exists('image', $validated)) {
            // If replacing image, optionally delete old one (best-effort) by parsing public_id
            $prev = $admin->profile_pic;
            if ($prev) {
                try {
                    if (preg_match('#/upload/(?:v\d+/)?([^\.\?#]+)#', $prev, $m)) {
                        $pid = $m[1];
                        // Best-effort: deletion should be done via CloudinaryController if desired
                    }
                } catch (\Throwable $e) {}
            }
            $admin->profile_pic = $validated['image'];
            unset($validated['image']);
        }

        $admin->fill($validated);
        $admin->save();

        return response()->json([
            'status' => true,
            'message' => 'Admin updated',
            'data' => $admin,
        ]);
    }

    public function destroy(Request $request, $id)
    {
        $me = $this->resolveFromToken($request);
        if (!$me) return response()->json(['message' => 'Unauthorized'], 401);
        $this->ensureManager($me);
        if ((int)$id === (int)$me->id) {
            return response()->json(['message' => 'You cannot delete your own account'], 403);
        }

        $admin = AdminUser::findOrFail($id);

        // Best-effort delete of Cloudinary image by parsing public_id from URL
        $prev = $admin->profile_pic;
        if ($prev) {
            try {
                if (preg_match('#/upload/(?:v\\d+/)?([^\\.\\?#]+)#', $prev, $m)) {
                    $pid = $m[1];
                    // No-op placeholder; actual deletion is handled via dedicated endpoint in CloudinaryController if wired
                }
            } catch (\Throwable $e) {}
        }

        $admin->delete();

        return response()->json([
            'status' => true,
            'message' => 'Admin deleted',
        ]);
    }
}
