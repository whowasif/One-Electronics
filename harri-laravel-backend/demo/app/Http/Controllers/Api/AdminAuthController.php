<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AdminUser;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class AdminAuthController extends Controller
{
    private const PASSWORD_RESET_TTL_SECONDS = 3600; // 60 minutes

    // POST /api/admin/login
    public function login(Request $request)
    {
        $recaptchaSecret = (string) env('RECAPTCHA_SECRET', '');
        if ($recaptchaSecret !== '') {
            $request->validate([
                'captcha_token' => 'required|string',
            ]);

            $ok = $this->verifyRecaptchaToken(
                $recaptchaSecret,
                (string) $request->input('captcha_token'),
                (string) $request->ip()
            );

            if (!$ok) {
                return response()->json(['message' => 'Captcha verification failed'], 422);
            }
        }

        $data = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string|min:4'
        ]);

        $admin = AdminUser::where('email', $data['email'])->where('is_active', 1)->first();
        if (!$admin) {
            return response()->json(['message' => 'Admin not found'], 404);
        }

        $stored = $admin->password_hash;
        $passwordOk = false;
        if (is_string($stored) && str_starts_with($stored, '$2y$')) {
            $passwordOk = Hash::check($data['password'], $stored);
        } else {
            // legacy plain text, compare directly then upgrade to bcrypt
            $passwordOk = $data['password'] === $stored;
            if ($passwordOk) {
                $admin->password_hash = $data['password']; // triggers mutator to hash
            }
        }

        if (!$passwordOk) {
            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        $admin->last_login = now()->toDateTimeString();
        $admin->save();

        $token = $this->signToken([
            'id' => $admin->id,
            'email' => $admin->email,
            'role' => $admin->role
        ]);

        return response()->json([
            'token' => $token,
            '_id' => $admin->id,
            'name' => $admin->full_name,
            'phone' => $admin->phone ?? '',
            'email' => $admin->email,
            'image' => $admin->profile_pic ?? '',
            'role' => $admin->role,
            'last_login' => $admin->last_login,
            'created_at' => $admin->created_at,
        ]);
    }

    private function verifyRecaptchaToken(string $secret, string $token, string $remoteIp): bool
    {
        if ($token === '' || $secret === '') return false;

        try {
            $res = Http::asForm()->timeout(5)->post('https://www.google.com/recaptcha/api/siteverify', [
                'secret' => $secret,
                'response' => $token,
                'remoteip' => $remoteIp,
            ]);

            if (!$res->ok()) return false;

            $json = $res->json();
            return is_array($json) && ($json['success'] ?? false) === true;
        } catch (\Throwable $e) {
            \Log::warning('reCAPTCHA verify failed: ' . $e->getMessage());
            return false;
        }
    }

    // POST /api/admin/register
    public function register(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|min:2',
            'email' => 'required|email|unique:admin_user,email',
            'password' => 'required|string|min:6'
        ]);

        // Determine role: first admin_user becomes superadmin, others default moderate
        $role = AdminUser::count() === 0 ? 'superadmin' : 'moderate';

        $admin = AdminUser::create([
            'username' => Str::lower(Str::replace(' ', '', $data['name'])),
            'email' => $data['email'],
            'password_hash' => $data['password'], // mutator hashes
            'full_name' => $data['name'],
            'role' => $role,
            'is_active' => 1,
            'last_login' => now()->toDateTimeString(),
            'created_at' => now()->toDateTimeString(),
        ]);

        $token = $this->signToken([
            'id' => $admin->id,
            'email' => $admin->email,
            'role' => $admin->role
        ]);

        return response()->json([
            'token' => $token,
            '_id' => $admin->id,
            'name' => $admin->full_name,
            'phone' => $admin->phone ?? '',
            'email' => $admin->email,
            'image' => $admin->profile_pic ?? '',
            'role' => $admin->role,
            'last_login' => $admin->last_login,
            'created_at' => $admin->created_at,
        ], 201);
    }

    // GET /api/admin/me (requires Authorization: Bearer <token>)
    public function me(Request $request)
    {
        $admin = $this->resolveFromToken($request);
        if (!$admin) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }
        return response()->json([
            '_id' => $admin->id,
            'username' => $admin->username,
            'name' => $admin->full_name,
            'email' => $admin->email,
            'phone' => $admin->phone ?? '',
            'image' => $admin->profile_pic ?? '',
            'role' => $admin->role,
            'last_login' => $admin->last_login,
            'created_at' => $admin->created_at,
            'is_active' => $admin->is_active,
        ]);
    }

    // PATCH /api/admin/profile (Bearer token)
    public function updateProfile(Request $request)
    {
        $admin = $this->resolveFromToken($request);
        if (!$admin) return response()->json(['message' => 'Unauthorized'], 401);

        $data = $request->validate([
            'name' => 'sometimes|required|string|min:2',
            'email' => 'sometimes|required|email|unique:admin_user,email,' . $admin->id,
            'phone' => 'nullable|string|max:20',
            'username' => 'sometimes|required|string|min:3|unique:admin_user,username,' . $admin->id,
            'role' => 'sometimes|required|string|in:superadmin,admin,moderate',
            'image' => 'nullable|string|max:512', // Cloudinary URL
        ]);

        // Only superadmin can change role
        if (isset($data['role']) && ($admin->role ?? null) !== 'superadmin') {
            unset($data['role']);
        }
        
        if(isset($data['name'])) $admin->full_name = $data['name'];
        if(isset($data['email'])) $admin->email = $data['email'];
        if(isset($data['phone'])) $admin->phone = $data['phone'];
        if(isset($data['username'])) $admin->username = $data['username'];
        if(isset($data['role'])) $admin->role = $data['role'];
        if(isset($data['image'])) $admin->profile_pic = $data['image'];
        
        $admin->save();
        
        return response()->json([
            '_id' => $admin->id,
            'username' => $admin->username,
            'name' => $admin->full_name,
            'email' => $admin->email,
            'phone' => $admin->phone ?? '',
            'image' => $admin->profile_pic ?? '',
            'role' => $admin->role,
            'last_login' => $admin->last_login,
            'created_at' => $admin->created_at,
        ]);
    }

    // POST /api/admin/change-password (Bearer token)
    public function changePassword(Request $request)
    {
        $admin = $this->resolveFromToken($request);
        if (!$admin) return response()->json(['message' => 'Unauthorized'], 401);
        $data = $request->validate([
            'current_password' => 'required|string',
            'new_password' => 'required|string|min:6|different:current_password'
        ]);
        if (!Hash::check($data['current_password'], $admin->password_hash)) {
            return response()->json(['message' => 'Current password incorrect'], 422);
        }
        $admin->password_hash = $data['new_password']; // mutator hashes
        $admin->save();
        return response()->json(['message' => 'Password updated']);
    }

    // PATCH /api/admin/forget-password
    public function forgetPassword(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|email',
        ]);

        // Don't leak whether an email exists
        $admin = AdminUser::where('email', $data['email'])->where('is_active', 1)->first();
        if ($admin) {
            $token = $this->signPasswordResetToken($admin);
            $adminPanelUrl = rtrim((string) (config('app.admin_panel_url') ?? env('ADMIN_PANEL_URL', '')), '/');
            $resetUrl = $adminPanelUrl ? ($adminPanelUrl . '/forgot-password/' . $token) : ('/forgot-password/' . $token);

            try {
                Mail::raw(
                    "You requested an admin password reset.\n\nReset link: {$resetUrl}\n\nIf you did not request this, ignore this email.",
                    function ($m) use ($admin) {
                        $m->to($admin->email)->subject('Admin Password Reset');
                    }
                );
            } catch (\Throwable $e) {
                \Log::error('Failed to send admin password reset email: ' . $e->getMessage());
            }
        }

        return response()->json([
            'message' => 'If that email exists, a reset link has been sent.',
        ]);
    }

    // PATCH /api/admin/confirm-forget-password
    public function confirmForgetPassword(Request $request)
    {
        $data = $request->validate([
            'token' => 'required|string',
            'password' => 'required|string|min:6',
        ]);

        $payload = $this->verifyPasswordResetToken($data['token']);
        if (!$payload) {
            return response()->json(['message' => 'Invalid or expired token'], 422);
        }

        $admin = AdminUser::where('email', $payload['email'])->where('is_active', 1)->first();
        if (!$admin) {
            return response()->json(['message' => 'Invalid token'], 422);
        }

        $expectedPh = hash('sha256', (string) $admin->password_hash);
        if (!hash_equals($expectedPh, (string) $payload['ph'])) {
            return response()->json(['message' => 'Invalid or expired token'], 422);
        }

        $admin->password_hash = $data['password'];
        $admin->save();

        return response()->json(['message' => 'Password reset successful']);
    }

    private function b64urlEncode(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    private function b64urlDecode(string $data): ?string
    {
        $padLen = (4 - (strlen($data) % 4)) % 4;
        $data .= str_repeat('=', $padLen);
        $decoded = base64_decode(strtr($data, '-_', '+/'), true);
        return $decoded === false ? null : $decoded;
    }

    private function signPasswordResetToken(AdminUser $admin): string
    {
        $secret = config('app.key', 'base64:admin_dev_secret');
        $now = time();
        $payload = [
            'email' => $admin->email,
            // binds token to current password hash so old tokens die after password change
            'ph' => hash('sha256', (string) $admin->password_hash),
            'iat' => $now,
            'exp' => $now + self::PASSWORD_RESET_TTL_SECONDS,
        ];
        $header = $this->b64urlEncode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
        $body = $this->b64urlEncode(json_encode($payload));
        $sig = $this->b64urlEncode(hash_hmac('sha256', $header . '.' . $body, $secret, true));
        return $header . '.' . $body . '.' . $sig;
    }

    private function verifyPasswordResetToken(string $token): ?array
    {
        $parts = explode('.', $token);
        if (count($parts) !== 3) return null;
        [$headerB64, $bodyB64, $sigB64] = $parts;

        $secret = config('app.key', 'base64:admin_dev_secret');
        $expectedSig = $this->b64urlEncode(hash_hmac('sha256', $headerB64 . '.' . $bodyB64, $secret, true));
        if (!hash_equals($expectedSig, $sigB64)) return null;

        $payloadJson = $this->b64urlDecode($bodyB64);
        if (!$payloadJson) return null;
        $payload = json_decode($payloadJson, true);
        if (!is_array($payload) || !isset($payload['email'], $payload['ph'], $payload['exp'])) return null;
        if ((int) $payload['exp'] < time()) return null;
        return $payload;
    }

    private function signToken(array $payload): string
    {
        $secret = config('app.key', 'base64:admin_dev_secret');
        $header = base64_encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
        $body = base64_encode(json_encode($payload + ['iat' => time()]));
        $signature = base64_encode(hash_hmac('sha256', $header . '.' . $body, $secret, true));
        return $header . '.' . $body . '.' . $signature;
    }

    private function resolveFromToken(Request $request): ?AdminUser
    {
        $auth = $request->header('Authorization');
        if (!$auth || !str_starts_with($auth, 'Bearer ')) {
            return null;
        }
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
}
