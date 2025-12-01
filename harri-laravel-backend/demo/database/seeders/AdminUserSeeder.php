<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\AdminUser;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        // Only seed if table empty
        if (AdminUser::count() === 0) {
            AdminUser::create([
                'username' => 'whowasif',
                'email' => 'wasifwho@gmail.com',
                'password_hash' => 'admin@1234', // mutator will hash
                'full_name' => 'Wasif Abdullah',
                'role' => 'admin',
                'is_active' => 1,
                'last_login' => null,
                'created_at' => now()->toDateTimeString(),
            ]);
        }
    }
}
