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
            ['external_hris_id' => 'POS-HR-MGR', 'code' => 'HR_MGR', 'name' => 'HR Manager', 'dept' => 'HR', 'level' => 'Manager'],
            ['external_hris_id' => 'POS-HR-STAFF', 'code' => 'HR_STAFF', 'name' => 'HR Staff', 'dept' => 'HR', 'level' => 'Staff'],
            ['external_hris_id' => 'POS-IT-MGR', 'code' => 'IT_MGR', 'name' => 'IT Manager', 'dept' => 'IT', 'level' => 'Manager'],
            ['external_hris_id' => 'POS-IT-DEV', 'code' => 'IT_DEV', 'name' => 'Software Developer', 'dept' => 'IT', 'level' => 'Staff'],
            ['external_hris_id' => 'POS-OPS-MGR', 'code' => 'OPS_MGR', 'name' => 'Operations Manager', 'dept' => 'OPS', 'level' => 'Manager'],
            ['external_hris_id' => 'POS-OPS-STAFF', 'code' => 'OPS_STAFF', 'name' => 'Operations Staff', 'dept' => 'OPS', 'level' => 'Staff'],
        ];

        foreach ($positions as $pos) {
            $department = Department::where('code', $pos['dept'])->first();

            Position::updateOrCreate(
                ['code' => $pos['code']],
                [
                    'external_hris_id' => $pos['external_hris_id'],
                    'name' => $pos['name'],
                    'level' => $pos['level'],
                    'department_id' => $department?->id,
                ]
            );
        }
    }
}
