<?php

namespace Database\Seeders;

use App\Models\HrisFieldMapping;
use Illuminate\Database\Seeder;

class HrisFieldMappingSeeder extends Seeder
{
    public function run(): void
    {
        $mappings = [
            ['hris_field' => 'employee_id', 'lms_entity' => 'employees', 'lms_field' => 'external_hris_id', 'is_required' => true, 'transform_rule' => 'trim'],
            ['hris_field' => 'employee_number', 'lms_entity' => 'employees', 'lms_field' => 'employee_number', 'is_required' => false, 'transform_rule' => 'trim'],
            ['hris_field' => 'full_name', 'lms_entity' => 'employees', 'lms_field' => 'full_name', 'is_required' => true, 'transform_rule' => 'trim'],
            ['hris_field' => 'work_email', 'lms_entity' => 'employees', 'lms_field' => 'work_email', 'is_required' => true, 'transform_rule' => 'lower'],
            ['hris_field' => 'department_id', 'lms_entity' => 'departments', 'lms_field' => 'external_hris_id', 'is_required' => false, 'transform_rule' => 'trim'],
            ['hris_field' => 'department_name', 'lms_entity' => 'departments', 'lms_field' => 'name', 'is_required' => false, 'transform_rule' => 'trim'],
            ['hris_field' => 'position_id', 'lms_entity' => 'positions', 'lms_field' => 'external_hris_id', 'is_required' => false, 'transform_rule' => 'trim'],
            ['hris_field' => 'position_name', 'lms_entity' => 'positions', 'lms_field' => 'name', 'is_required' => false, 'transform_rule' => 'trim'],
            ['hris_field' => 'manager_id', 'lms_entity' => 'employee_managers', 'lms_field' => 'manager_id', 'is_required' => false, 'transform_rule' => 'trim'],
            ['hris_field' => 'join_date', 'lms_entity' => 'employees', 'lms_field' => 'join_date', 'is_required' => false, 'transform_rule' => 'date'],
            ['hris_field' => 'employment_status', 'lms_entity' => 'employees', 'lms_field' => 'employment_status', 'is_required' => true, 'transform_rule' => 'lower'],
            ['hris_field' => 'work_location', 'lms_entity' => 'employees', 'lms_field' => 'work_location', 'is_required' => false, 'transform_rule' => 'trim'],
        ];

        foreach ($mappings as $mapping) {
            HrisFieldMapping::updateOrCreate(
                ['hris_field' => $mapping['hris_field']],
                $mapping
            );
        }
    }
}
