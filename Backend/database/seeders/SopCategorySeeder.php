<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SopCategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['code' => 'OPS', 'name_id' => 'Operasional', 'name_en' => 'Operations', 'risk_level' => 'standard'],
            ['code' => 'IT', 'name_id' => 'Teknologi Informasi', 'name_en' => 'Information Technology', 'risk_level' => 'high'],
            ['code' => 'HR', 'name_id' => 'Sumber Daya Manusia', 'name_en' => 'Human Resources', 'risk_level' => 'standard'],
            ['code' => 'FIN', 'name_id' => 'Keuangan', 'name_en' => 'Finance', 'risk_level' => 'high'],
            ['code' => 'HSE', 'name_id' => 'Keselamatan & Kesehatan Kerja', 'name_en' => 'Health, Safety & Environment', 'risk_level' => 'critical'],
        ];

        foreach ($categories as $category) {
            DB::table('sop_categories')->updateOrInsert(
                ['code' => $category['code']],
                $category + ['created_at' => now(), 'updated_at' => now()],
            );
        }
    }
}
