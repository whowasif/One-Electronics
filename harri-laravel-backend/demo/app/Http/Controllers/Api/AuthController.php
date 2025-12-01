<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Routing\Controller as BaseController;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\ApiToken;

class AuthController extends BaseController
{
    private function issueToken(string $userId): string
    {
        $token = Str::random(40);
        ApiToken::create([
            'user_id' => $userId,
            'token' => $token,
            'issued_at' => now(),
        ]);
        return $token;
    }

    private function findUserByToken(?string $token): ?\App\Models\User
    {
        if (!$token) return null;
        $record = ApiToken::where('token', $token)->first();
        if (!$record) return null;
        return User::find($record->user_id);
    }

    public function signup(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6'
        ]);

        $user = new User();
        $user->name = $data['name'];
        $user->email = $data['email'];
        $user->password = Hash::make($data['password']);
        $user->save();

        $token = $this->issueToken((string) $user->id);
        $publicUser = $user->toArray();
        unset($publicUser['password']);

        return response()->json([
            'data' => [
                'token' => $token,
                'user' => $publicUser,
            ]
        ]);
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string'
        ]);

        $user = User::where('email', $data['email'])->first();
        if (!$user || !Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        $token = $this->issueToken((string) $user->id);
        $publicUser = $user->toArray();
        unset($publicUser['password']);

        return response()->json([
            'data' => [
                'token' => $token,
                'user' => $publicUser,
            ]
        ]);
    }

    public function me(Request $request)
    {
        $auth = $request->header('Authorization');
        $token = null;
        if ($auth && str_starts_with($auth, 'Bearer ')) {
            $token = substr($auth, 7);
        }
        $user = $this->findUserByToken($token);
        if (!$user) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }
        $publicUser = $user->toArray();
        unset($publicUser['password']);
        return response()->json($publicUser);
    }
}
