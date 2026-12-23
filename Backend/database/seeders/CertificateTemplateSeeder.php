<?php

namespace Database\Seeders;

use App\Models\CertificateTemplate;
use Illuminate\Database\Seeder;

class CertificateTemplateSeeder extends Seeder
{
    public function run(): void
    {
        CertificateTemplate::updateOrCreate(
            ['code' => 'COMPLETION-ID'],
            [
                'name' => 'Sertifikat Penyelesaian (ID)',
                'template_storage_key' => 'templates/certificates/completion-id.pdf',
                'validity_months' => 24,
                'is_active' => true,
            ]
        );
    }
}
