<?php

namespace Database\Seeders;

use App\Models\Department;
use Illuminate\Database\Seeder;

class DepartmentSeeder extends Seeder
{
    public function run(): void
    {
        $departments = [
            ['external_hris_id' => 'DEPT-HR', 'code' => 'HR', 'name' => 'Sumber Daya Manusia'],
            ['external_hris_id' => 'DEPT-FIN', 'code' => 'FIN', 'name' => 'Keuangan'],
            ['external_hris_id' => 'DEPT-OPS', 'code' => 'OPS', 'name' => 'Operasi'],
            ['external_hris_id' => 'DEPT-IT', 'code' => 'IT', 'name' => 'Teknologi Informasi'],
            ['external_hris_id' => 'DEPT-MKT', 'code' => 'MKT', 'name' => 'Pemasaran'],
            ['external_hris_id' => 'DEPT-PROD', 'code' => 'PROD', 'name' => 'Produksi'],
            ['external_hris_id' => 'DEPT-QA', 'code' => 'QA', 'name' => 'Jaminan Kualitas'],
        ];

        foreach ($departments as $dept) {
            Department::updateOrCreate(
                ['code' => $dept['code']],
                $dept
            );
        }
    }
}
