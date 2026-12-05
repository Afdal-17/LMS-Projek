<?php

namespace Database\Seeders;

use App\Models\Department;
use App\Models\Position;
use Illuminate\Database\Seeder;

class PositionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $positions = [
            ['external_hris_id' => 'POS-HR-MGR', 'code' => 'HR_MGR', 'name' => 'HR Manager', 'dept' => 'HR'],
            ['external_hris_id' => 'POS-HR-STAFF', 'code' => 'HR_STAFF', 'name' => 'HR Staff', 'dept' => 'HR'],
            ['external_hris_id' => 'POS-IT-MGR', 'code' => 'IT_MGR', 'name' => 'IT Manager', 'dept' => 'IT'],
            ['external_hris_id' => 'POS-IT-DEV', 'code' => 'IT_DEV', 'name' => 'Software Developer', 'dept' => 'IT'],
            ['external_hris_id' => 'POS-OPS-MGR', 'code' => 'OPS_MGR', 'name' => 'Operations Manager', 'dept' => 'OPS'],
            ['external_hris_id' => 'POS-OPS-STAFF', 'code' => 'OPS_STAFF', 'name' => 'Operations Staff', 'dept' => 'OPS'],
        ];

        foreach ($positions as $pos) {
            $department = Department::where('code', $pos['dept'])->first();

            Position::updateOrCreate(
                ['code' => $pos['code']],
                [
                    'external_hris_id' => $pos['external_hris_id'],
                    'name' => $pos['name'],
                    'department_id' => $department?->id,
                ]
            );
        }
    }
}
