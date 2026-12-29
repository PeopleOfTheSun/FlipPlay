<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class CreatorSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'creator@flipplay.test'],
            [
                'name' => 'Creator FlipPlay',
                'password' => 'password123', // otomatis di-hash oleh cast 'hashed'
                'role' => 'creator',
            ]
        );
    }
}
