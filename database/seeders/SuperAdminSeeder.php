<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SuperAdminSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::updateOrCreate(
            [
                'email' => 'admin@school.test',
            ],
            [
                'name' => 'Super Admin',
                'password' => Hash::make('ChangeMe123!'),
            ]
        );

        $user->assignRole('Super Admin');
    }
}