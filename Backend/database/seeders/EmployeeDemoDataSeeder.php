<?php

namespace Database\Seeders;

use App\Models\Assessment;
use App\Models\AssessmentAttempt;
use App\Models\Certificate;
use App\Models\CertificateTemplate;
use App\Models\Competency;
use App\Models\CompetencyLevel;
use App\Models\Course;
use App\Models\CourseProgress;
use App\Models\CourseTranslation;
use App\Models\Employee;
use App\Models\EmployeeCompetency;
use App\Models\LearningAssignment;
use App\Models\LearningMaterial;
use App\Models\LearningPath;
use App\Models\LearningPathItem;
use App\Models\Lesson;
use App\Models\LessonProgress;
use App\Models\LessonTranslation;
use App\Models\Notification;
use App\Models\Position;
use App\Models\PositionCompetency;
use App\Models\Sop;
use App\Models\SopAcknowledgement;
use App\Models\SopCategory;
use App\Models\SopVersion;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class EmployeeDemoDataSeeder extends Seeder
{
    public function run(): void
    {
        $adminUser = User::where('email', 'admin@lms.local')->first() ?? User::first();
        $ownerEmployee = Employee::whereHas('user.roles', fn ($q) => $q->whereIn('code', ['superadmin', 'hr']))->first()
            ?? Employee::first();

        // 1. Courses (Mandatory & Optional) + Lessons + Materials (Video & PDF)
        $mandatoryCourse = Course::firstOrCreate(
            ['code' => 'CRS-SEC-101'],
            [
                'is_mandatory' => true,
                'estimated_duration_minutes' => 45,
                'status' => 'published',
                'created_by' => $adminUser?->id,
            ]
        );
        CourseTranslation::updateOrCreate(
            ['course_id' => $mandatoryCourse->id, 'language_code' => 'id'],
            ['title' => 'Keamanan Informasi & Kepatuhan Data', 'description' => 'Panduan wajib menjaga kerahasiaan data perusahaan dan mencegah phishing.']
        );
        CourseTranslation::updateOrCreate(
            ['course_id' => $mandatoryCourse->id, 'language_code' => 'en'],
            ['title' => 'Information Security & Data Compliance', 'description' => 'Mandatory guide to protecting corporate data and preventing phishing.']
        );

        $lesson1 = Lesson::firstOrCreate(
            ['course_id' => $mandatoryCourse->id, 'sequence_order' => 1],
            ['title' => 'Pengenalan Keamanan Informasi', 'content_type' => 'video', 'duration_seconds' => 330]
        );
        LessonTranslation::updateOrCreate(
            ['lesson_id' => $lesson1->id, 'language_code' => 'id'],
            ['title' => 'Pengenalan Keamanan Informasi', 'body_text' => 'Video pengenalan prinsip CIA Triad dan keamanan akun kerja.']
        );
        LessonTranslation::updateOrCreate(
            ['lesson_id' => $lesson1->id, 'language_code' => 'en'],
            ['title' => 'Introduction to Information Security', 'body_text' => 'Video introduction to CIA Triad and corporate account security.']
        );

        LearningMaterial::firstOrCreate(
            ['lesson_id' => $lesson1->id, 'sequence_order' => 1],
            [
                'language_code' => 'id',
                'file_name' => 'Video Pengenalan Keamanan Informasi',
                'original_name' => 'Video Pengenalan Keamanan Informasi',
                'mime_type' => 'video/external',
                'external_url' => 'https://www.youtube.com/watch?v=inWWhr5tnEA',
                'thumbnail_url' => 'https://img.youtube.com/vi/inWWhr5tnEA/hqdefault.jpg',
                'duration_seconds' => 330,
            ]
        );

        $lesson2 = Lesson::firstOrCreate(
            ['course_id' => $mandatoryCourse->id, 'sequence_order' => 2],
            ['title' => 'Kebijakan Password & Autentikasi MFA', 'content_type' => 'text', 'duration_seconds' => 600]
        );
        LessonTranslation::updateOrCreate(
            ['lesson_id' => $lesson2->id, 'language_code' => 'id'],
            ['title' => 'Kebijakan Password & Autentikasi MFA', 'body_text' => 'Gunakan password minimal 12 karakter dan aktifkan MFA.']
        );
        LessonTranslation::updateOrCreate(
            ['lesson_id' => $lesson2->id, 'language_code' => 'en'],
            ['title' => 'Password Policy & MFA Authentication', 'body_text' => 'Use at least 12 characters and enable MFA.']
        );

        $optionalCourse = Course::firstOrCreate(
            ['code' => 'CRS-PROD-201'],
            [
                'is_mandatory' => false,
                'estimated_duration_minutes' => 30,
                'status' => 'published',
                'created_by' => $adminUser?->id,
            ]
        );
        CourseTranslation::updateOrCreate(
            ['course_id' => $optionalCourse->id, 'language_code' => 'id'],
            ['title' => 'Produktivitas Kerja & Manajemen Waktu', 'description' => 'Kursus pengembangan diri untuk mengatur prioritas kerja harian.']
        );
        CourseTranslation::updateOrCreate(
            ['course_id' => $optionalCourse->id, 'language_code' => 'en'],
            ['title' => 'Workplace Productivity & Time Management', 'description' => 'Self-development course to manage daily work priorities.']
        );

        $optLesson = Lesson::firstOrCreate(
            ['course_id' => $optionalCourse->id, 'sequence_order' => 1],
            ['title' => 'Teknik Prioritas Matriks Eisenhower', 'content_type' => 'video', 'duration_seconds' => 270]
        );
        LessonTranslation::updateOrCreate(
            ['lesson_id' => $optLesson->id, 'language_code' => 'id'],
            ['title' => 'Teknik Prioritas Matriks Eisenhower', 'body_text' => 'Cara memilah tugas penting dan mendesak secara efektif.']
        );
        LessonTranslation::updateOrCreate(
            ['lesson_id' => $optLesson->id, 'language_code' => 'en'],
            ['title' => 'Eisenhower Matrix Prioritization', 'body_text' => 'How to separate urgent and important tasks effectively.']
        );
        LearningMaterial::firstOrCreate(
            ['lesson_id' => $optLesson->id, 'sequence_order' => 1],
            [
                'language_code' => 'id',
                'file_name' => 'Video Teknik Prioritas Kerja',
                'original_name' => 'Video Teknik Prioritas Kerja',
                'mime_type' => 'video/external',
                'external_url' => 'https://www.youtube.com/watch?v=tT89OZ7TNwc',
                'thumbnail_url' => 'https://img.youtube.com/vi/tT89OZ7TNwc/hqdefault.jpg',
                'duration_seconds' => 270,
            ]
        );

        // 2. SOPs + Published Version + Dummy PDF
        $sopCategory = SopCategory::first();
        if (! $sopCategory) {
            $sopCategory = SopCategory::create([
                'code' => 'SEC',
                'name_id' => 'Keamanan & K3',
                'name_en' => 'Security & HSE',
                'risk_level' => 'high',
            ]);
        }

        $samplePdfContent = "%PDF-1.4\n1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj\n2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj\n3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R >>endobj\n4 0 obj<< /Length 44 >>stream\nBT /F1 18 Tf 72 700 Td (SOP Corporate LMS) Tj ET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000190 00000 n \ntrailer<< /Size 5 /Root 1 0 R >>\nstartxref\n285\n%%EOF";
        Storage::disk('local')->put('sops/sop-sec-001.pdf', $samplePdfContent);

        $sop1 = Sop::firstOrCreate(
            ['sop_code' => 'SOP-SEC-001'],
            [
                'category_id' => $sopCategory->code,
                'owner_employee_id' => $ownerEmployee?->id,
                'title_id' => 'Prosedur Keamanan Informasi & Akses Sistem',
                'title_en' => 'Information Security & System Access Procedure',
                'is_mandatory' => true,
                'requires_assessment' => false,
                'status' => 'active',
            ]
        );
        $sop1Ver = SopVersion::firstOrCreate(
            ['sop_id' => $sop1->id, 'version_number' => 1],
            [
                'file_storage_key' => 'sops/sop-sec-001.pdf',
                'file_checksum' => hash('sha256', $samplePdfContent),
                'change_summary' => 'Rilis awal prosedur keamanan sistem.',
                'effective_date' => now()->subDays(14)->toDateString(),
                'review_due_date' => now()->addYear()->toDateString(),
                'published_by' => $adminUser?->id,
                'published_at' => now()->subDays(14),
                'status' => 'published',
            ]
        );

        $sop2 = Sop::firstOrCreate(
            ['sop_code' => 'SOP-K3-001'],
            [
                'category_id' => $sopCategory->code,
                'owner_employee_id' => $ownerEmployee?->id,
                'title_id' => 'Prosedur Keselamatan Kerja & Evakuasi Darurat',
                'title_en' => 'Occupational Safety & Emergency Evacuation Procedure',
                'is_mandatory' => true,
                'requires_assessment' => false,
                'status' => 'active',
            ]
        );
        $sop2Ver = SopVersion::firstOrCreate(
            ['sop_id' => $sop2->id, 'version_number' => 1],
            [
                'file_storage_key' => 'sops/sop-sec-001.pdf',
                'file_checksum' => hash('sha256', $samplePdfContent),
                'change_summary' => 'Rilis awal prosedur K3.',
                'effective_date' => now()->subDays(30)->toDateString(),
                'review_due_date' => now()->addYear()->toDateString(),
                'published_by' => $adminUser?->id,
                'published_at' => now()->subDays(30),
                'status' => 'published',
            ]
        );

        // 3. Assessment (pastikan tersedia)
        $assessment = Assessment::first();
        if (! $assessment) {
            $this->call(AssessmentSeeder::class);
            $assessment = Assessment::first();
        }

        // 4. Learning Path + Items
        $learningPath = LearningPath::firstOrCreate(
            ['code' => 'LP-ONBOARD-ALL'],
            [
                'title_id' => 'Onboarding & Kepatuhan Dasar Karyawan',
                'title_en' => 'Employee Onboarding & Basic Compliance',
                'description_id' => 'Jalur belajar wajib bagi seluruh karyawan perusahaan.',
                'description_en' => 'Mandatory learning path for all company employees.',
                'target_rule_type' => 'all',
                'default_due_days' => 30,
                'renewal_interval_months' => 12,
                'is_mandatory' => true,
                'is_active' => true,
            ]
        );

        LearningPathItem::firstOrCreate(
            ['learning_path_id' => $learningPath->id, 'sequence_order' => 1],
            ['item_type' => 'course', 'item_id' => $mandatoryCourse->id, 'is_mandatory' => true]
        );
        LearningPathItem::firstOrCreate(
            ['learning_path_id' => $learningPath->id, 'sequence_order' => 2],
            ['item_type' => 'sop', 'item_id' => $sop1->id, 'is_mandatory' => true]
        );
        if ($assessment) {
            LearningPathItem::firstOrCreate(
                ['learning_path_id' => $learningPath->id, 'sequence_order' => 3],
                ['item_type' => 'assessment', 'item_id' => $assessment->id, 'is_mandatory' => true]
            );
        }

        // 5. Competency Framework & Position Standards
        $compSec = Competency::firstOrCreate(
            ['code' => 'COMP-SEC'],
            [
                'name_id' => 'Kesadaran Keamanan Informasi',
                'name_en' => 'Information Security Awareness',
                'description_id' => 'Kemampuan menerapkan standar keamanan data perusahaan.',
                'description_en' => 'Ability to apply corporate data security standards.',
            ]
        );
        $compK3 = Competency::firstOrCreate(
            ['code' => 'COMP-K3'],
            [
                'name_id' => 'Keselamatan & Kepatuhan Kerja',
                'name_en' => 'Workplace Safety & Compliance',
                'description_id' => 'Pemahaman prosedur K3 dan tanggap darurat.',
                'description_en' => 'Understanding of workplace safety and emergency response.',
            ]
        );

        $secLvl2 = null;
        $secLvl3 = null;
        foreach ([1 => ['Dasar', 'Basic'], 2 => ['Menengah', 'Intermediate'], 3 => ['Mahir', 'Advanced']] as $num => [$idLbl, $enLbl]) {
            $lvl = CompetencyLevel::firstOrCreate(
                ['competency_id' => $compSec->id, 'level_number' => $num],
                [
                    'label_id' => $idLbl,
                    'label_en' => $enLbl,
                    'criteria_description_id' => "Level {$num}: {$idLbl}",
                    'criteria_description_en' => "Level {$num}: {$enLbl}",
                ]
            );
            if ($num === 2) {
                $secLvl2 = $lvl;
            }
            if ($num === 3) {
                $secLvl3 = $lvl;
            }
        }

        $k3Lvl2 = null;
        foreach ([1 => ['Dasar', 'Basic'], 2 => ['Menengah', 'Intermediate'], 3 => ['Mahir', 'Advanced']] as $num => [$idLbl, $enLbl]) {
            $lvl = CompetencyLevel::firstOrCreate(
                ['competency_id' => $compK3->id, 'level_number' => $num],
                [
                    'label_id' => $idLbl,
                    'label_en' => $enLbl,
                    'criteria_description_id' => "Level {$num}: {$idLbl}",
                    'criteria_description_en' => "Level {$num}: {$enLbl}",
                ]
            );
            if ($num === 2) {
                $k3Lvl2 = $lvl;
            }
        }

        foreach (Position::all() as $pos) {
            if ($secLvl2) {
                PositionCompetency::firstOrCreate(
                    ['position_id' => $pos->id, 'competency_id' => $compSec->id],
                    ['required_level_id' => $secLvl2->id, 'recommended_learning_path_id' => $learningPath->id]
                );
            }
            if ($k3Lvl2) {
                PositionCompetency::firstOrCreate(
                    ['position_id' => $pos->id, 'competency_id' => $compK3->id],
                    ['required_level_id' => $k3Lvl2->id, 'recommended_learning_path_id' => $learningPath->id]
                );
            }
        }

        // 6. Certificate Template + Demo PDF
        $tpl = CertificateTemplate::first() ?? CertificateTemplate::create([
            'code' => 'CERT-COMPLETION',
            'name' => 'Sertifikat Kelulusan Pelatihan',
            'template_storage_key' => 'certificates/template-default.pdf',
            'validity_months' => 12,
            'is_active' => true,
        ]);
        Storage::disk('local')->put('certificates/demo-certificate.pdf', $samplePdfContent);

        // 7. Isi data personal untuk seluruh Employee aktif agar semua halaman Karyawan terisi
        $defaultPosition = Position::first();
        $employees = Employee::where('employment_status', 'active')->with('user')->get();

        foreach ($employees as $emp) {
            if (! $emp->position_id && $defaultPosition) {
                $emp->update(['position_id' => $defaultPosition->id]);
            }

            // Assignments: 1 course in_progress, 1 SOP assigned (pending ack), 1 SOP completed, 1 assessment assigned
            $courseAssign = LearningAssignment::firstOrCreate(
                ['employee_id' => $emp->id, 'item_type' => 'course', 'item_id' => $mandatoryCourse->id],
                [
                    'assignment_source' => 'rule',
                    'learning_path_id' => $learningPath->id,
                    'is_mandatory' => true,
                    'status' => 'in_progress',
                    'assigned_at' => now()->subDays(5),
                    'due_at' => now()->addDays(10),
                ]
            );

            LearningAssignment::firstOrCreate(
                ['employee_id' => $emp->id, 'item_type' => 'sop', 'item_id' => $sop1Ver->id],
                [
                    'assignment_source' => 'rule',
                    'learning_path_id' => $learningPath->id,
                    'is_mandatory' => true,
                    'status' => 'assigned',
                    'assigned_at' => now()->subDays(3),
                    'due_at' => now()->addDays(5),
                ]
            );

            LearningAssignment::firstOrCreate(
                ['employee_id' => $emp->id, 'item_type' => 'sop', 'item_id' => $sop2Ver->id],
                [
                    'assignment_source' => 'rule',
                    'learning_path_id' => $learningPath->id,
                    'is_mandatory' => true,
                    'status' => 'completed',
                    'assigned_at' => now()->subDays(20),
                    'due_at' => now()->subDays(5),
                    'completed_at' => now()->subDays(7),
                ]
            );

            SopAcknowledgement::firstOrCreate(
                ['sop_version_id' => $sop2Ver->id, 'employee_id' => $emp->id],
                ['acknowledged_at' => now()->subDays(7), 'ip_address' => '127.0.0.1']
            );

            if ($assessment) {
                LearningAssignment::firstOrCreate(
                    ['employee_id' => $emp->id, 'item_type' => 'assessment', 'item_id' => $assessment->id],
                    [
                        'assignment_source' => 'rule',
                        'learning_path_id' => $learningPath->id,
                        'is_mandatory' => true,
                        'status' => 'assigned',
                        'assigned_at' => now()->subDays(2),
                        'due_at' => now()->addDays(7),
                    ]
                );

                // Riwayat 1 attempt yang sudah selesai agar Riwayat & Asesmen tampil terisi
                if (! AssessmentAttempt::where('assessment_id', $assessment->id)->where('employee_id', $emp->id)->exists()) {
                    AssessmentAttempt::create([
                        'id' => (string) Str::uuid(),
                        'assessment_id' => $assessment->id,
                        'employee_id' => $emp->id,
                        'attempt_number' => 1,
                        'started_at' => now()->subDays(4)->subMinutes(12),
                        'submitted_at' => now()->subDays(4),
                        'score' => 100.0,
                        'passing_grade_snapshot' => $assessment->passing_grade,
                        'status' => 'graded',
                        'questions_snapshot' => [],
                    ]);
                }
            }

            // Course & Lesson progress (50%: lesson1 selesai, video optional posisi 45s)
            CourseProgress::firstOrCreate(
                ['employee_id' => $emp->id, 'course_id' => $mandatoryCourse->id],
                [
                    'learning_assignment_id' => $courseAssign->id,
                    'progress_percentage' => 50,
                    'status' => 'in_progress',
                    'started_at' => now()->subDays(4),
                ]
            );
            LessonProgress::firstOrCreate(
                ['employee_id' => $emp->id, 'lesson_id' => $lesson1->id],
                [
                    'learning_assignment_id' => $courseAssign->id,
                    'last_position_seconds' => 330,
                    'is_completed' => true,
                    'completed_at' => now()->subDays(4),
                ]
            );

            // Employee competencies (1 met/exceeded, 1 gap)
            if ($secLvl3) {
                EmployeeCompetency::firstOrCreate(
                    ['employee_id' => $emp->id, 'competency_id' => $compSec->id],
                    ['achieved_level_id' => $secLvl3->id, 'status' => 'exceeded', 'evaluated_at' => now()->subDays(6)]
                );
            }
            if ($k3Lvl2) {
                EmployeeCompetency::firstOrCreate(
                    ['employee_id' => $emp->id, 'competency_id' => $compK3->id],
                    ['achieved_level_id' => null, 'status' => 'gap', 'evaluated_at' => null]
                );
            }

            // Certificates (1 aktif, 1 segera berakhir)
            if (! Certificate::where('employee_id', $emp->id)->exists()) {
                $shortEmp = strtoupper(substr(str_replace('-', '', $emp->id), 0, 4));
                Certificate::create([
                    'verification_id' => "CERT-ACT-{$shortEmp}",
                    'employee_id' => $emp->id,
                    'template_id' => $tpl->id,
                    'learning_path_id' => $learningPath->id,
                    'course_id' => $mandatoryCourse->id,
                    'issued_at' => now()->subMonths(2),
                    'expires_at' => now()->addMonths(10),
                    'status' => 'active',
                    'file_storage_key' => 'certificates/demo-certificate.pdf',
                ]);
                Certificate::create([
                    'verification_id' => "CERT-EXP-{$shortEmp}",
                    'employee_id' => $emp->id,
                    'template_id' => $tpl->id,
                    'learning_path_id' => $learningPath->id,
                    'course_id' => $optionalCourse->id,
                    'issued_at' => now()->subMonths(11),
                    'expires_at' => now()->addDays(12),
                    'status' => 'active',
                    'file_storage_key' => 'certificates/demo-certificate.pdf',
                ]);
            }

            // Notification
            if ($emp->user_id && ! Notification::where('user_id', $emp->user_id)->exists()) {
                Notification::create([
                    'user_id' => $emp->user_id,
                    'event_type' => 'mandatory_assignment',
                    'title_id' => 'Pelatihan Wajib Baru Ditugaskan',
                    'title_en' => 'New Mandatory Training Assigned',
                    'body_id' => 'Segera selesaikan Keamanan Informasi & Kepatuhan Data sebelum tenggat.',
                    'body_en' => 'Please complete Information Security & Data Compliance before the due date.',
                    'reference_type' => 'course',
                    'reference_id' => $mandatoryCourse->id,
                    'channel' => 'in_app',
                    'is_read' => false,
                    'sent_at' => now()->subHours(3),
                ]);
            }
        }
    }
}
