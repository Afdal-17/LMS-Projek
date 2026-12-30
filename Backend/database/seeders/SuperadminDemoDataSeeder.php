<?php

namespace Database\Seeders;

use App\Models\Assessment;
use App\Models\AssessmentAnswer;
use App\Models\AssessmentAttempt;
use App\Models\AuditLog;
use App\Models\Competency;
use App\Models\Course;
use App\Models\CourseTranslation;
use App\Models\Department;
use App\Models\Employee;
use App\Models\EvaluationRubric;
use App\Models\HrisSyncLog;
use App\Models\LearningMaterial;
use App\Models\LearningPath;
use App\Models\LearningPathItem;
use App\Models\Lesson;
use App\Models\LessonTranslation;
use App\Models\PracticalEvaluation;
use App\Models\Question;
use App\Models\RemedialAssignment;
use App\Models\Sop;
use App\Models\SopCategory;
use App\Models\SopVersion;
use App\Models\SystemSetting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class SuperadminDemoDataSeeder extends Seeder
{
    public function run(): void
    {
        $adminUser = User::where('email', 'admin@lms.local')->first() ?? User::first();
        $managerEmp = Employee::whereHas('user.roles', fn ($q) => $q->where('code', 'manager'))->first()
            ?? Employee::first();
        $staffEmp = Employee::whereHas('user.roles', fn ($q) => $q->where('code', 'employee'))->first()
            ?? Employee::first();
        $department = Department::first();
        $sopCategory = SopCategory::first();

        $samplePdfContent = "%PDF-1.4\n1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj\n2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj\n3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R >>endobj\n4 0 obj<< /Length 44 >>stream\nBT /F1 18 Tf 72 700 Td (Corporate LMS Doc) Tj ET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000190 00000 n \ntrailer<< /Size 5 /Root 1 0 R >>\nstartxref\n285\n%%EOF";

        // 1. Draft SOP + Draft Version (untuk tab Draf & Alur Persetujuan)
        if ($sopCategory) {
            Storage::disk('local')->put('sops/sop-hr-draft-01.pdf', $samplePdfContent);
            $draftSop = Sop::firstOrCreate(
                ['sop_code' => 'SOP-HR-DRAFT-01'],
                [
                    'category_id' => $sopCategory->code,
                    'owner_employee_id' => $managerEmp?->id,
                    'title_id' => 'Draf Prosedur Cuti & Izin Kerja',
                    'title_en' => 'Draft Leave & Work Permit Procedure',
                    'is_mandatory' => false,
                    'requires_assessment' => false,
                    'status' => 'draft',
                ]
            );
            SopVersion::firstOrCreate(
                ['sop_id' => $draftSop->id, 'version_number' => 1],
                [
                    'file_storage_key' => 'sops/sop-hr-draft-01.pdf',
                    'file_checksum' => hash('sha256', $samplePdfContent),
                    'change_summary' => 'Draf awal menunggu persetujuan Superadmin/HR.',
                    'effective_date' => now()->addDays(7)->toDateString(),
                    'review_due_date' => now()->addYear()->toDateString(),
                    'status' => 'draft',
                ]
            );
        }

        // 2. Draft Course + Lesson + PDF Material (untuk Manajemen Pembelajaran)
        Storage::disk('local')->put('materials/leadership-guide.pdf', $samplePdfContent);
        $draftCourse = Course::firstOrCreate(
            ['code' => 'CRS-LEAD-DRAFT'],
            [
                'is_mandatory' => false,
                'estimated_duration_minutes' => 40,
                'status' => 'draft',
                'created_by' => $adminUser?->id,
            ]
        );
        CourseTranslation::updateOrCreate(
            ['course_id' => $draftCourse->id, 'language_code' => 'id'],
            ['title' => 'Dasar Kepemimpinan Tim (Draf)', 'description' => 'Materi pelatihan kepemimpinan untuk calon supervisor.']
        );
        CourseTranslation::updateOrCreate(
            ['course_id' => $draftCourse->id, 'language_code' => 'en'],
            ['title' => 'Team Leadership Basics (Draft)', 'description' => 'Leadership training material for aspiring supervisors.']
        );
        $draftLesson = Lesson::firstOrCreate(
            ['course_id' => $draftCourse->id, 'sequence_order' => 1],
            ['title' => 'Modul 1: Komunikasi Efektif Tim', 'content_type' => 'pdf', 'duration_seconds' => 480]
        );
        LessonTranslation::updateOrCreate(
            ['lesson_id' => $draftLesson->id, 'language_code' => 'id'],
            ['title' => 'Modul 1: Komunikasi Efektif Tim', 'body_text' => 'Panduan komunikasi 1-on-1 dengan anggota tim.']
        );
        LessonTranslation::updateOrCreate(
            ['lesson_id' => $draftLesson->id, 'language_code' => 'en'],
            ['title' => 'Module 1: Effective Team Communication', 'body_text' => 'Guide for 1-on-1 communication with team members.']
        );
        LearningMaterial::firstOrCreate(
            ['lesson_id' => $draftLesson->id, 'sequence_order' => 1],
            [
                'language_code' => 'id',
                'file_name' => 'leadership-guide.pdf',
                'original_name' => 'Panduan_Komunikasi_Tim.pdf',
                'mime_type' => 'application/pdf',
                'file_size' => strlen($samplePdfContent),
                'file_size_bytes' => strlen($samplePdfContent),
                'storage_key' => 'materials/leadership-guide.pdf',
            ]
        );

        // 3. Optional Learning Path (untuk tab Opsional & Aturan Penugasan)
        $optPath = LearningPath::firstOrCreate(
            ['code' => 'LP-OPT-LEAD'],
            [
                'title_id' => 'Jalur Pengembangan Kepemimpinan',
                'title_en' => 'Leadership Development Path',
                'description_id' => 'Jalur belajar opsional untuk pengembangan kompetensi kepemimpinan.',
                'description_en' => 'Optional learning path for leadership competency development.',
                'target_rule_type' => $department ? 'department' : 'all',
                'target_department_id' => $department?->id,
                'default_due_days' => 60,
                'is_mandatory' => false,
                'is_active' => true,
            ]
        );
        LearningPathItem::firstOrCreate(
            ['learning_path_id' => $optPath->id, 'sequence_order' => 1],
            ['item_type' => 'course', 'item_id' => $draftCourse->id, 'is_mandatory' => false]
        );

        // 4. Assessment dengan Soal Essay + Attempt Pending Grading + Remedial
        $essayAssessment = Assessment::firstOrCreate(
            ['code' => 'ASM-ESSAY-01'],
            [
                'title_id' => 'Studi Kasus Penanganan Insiden Kerja',
                'title_en' => 'Workplace Incident Case Study',
                'passing_grade' => 70.00,
                'time_limit_minutes' => 45,
                'max_attempts' => 2,
                'randomize_questions' => false,
                'randomize_options' => false,
                'show_answer_review' => true,
                'status' => 'published',
            ]
        );

        $essayQuestion = Question::firstOrCreate(
            ['assessment_id' => $essayAssessment->id, 'sequence_order' => 1],
            [
                'question_type' => 'essay',
                'prompt_id' => 'Jelaskan langkah-langkah penanganan awal jika terjadi kebocoran data internal.',
                'prompt_en' => 'Explain the initial response steps if an internal data breach occurs.',
                'points' => 100.00,
                'is_active' => true,
            ]
        );

        if ($staffEmp && ! AssessmentAttempt::where('assessment_id', $essayAssessment->id)->where('employee_id', $staffEmp->id)->exists()) {
            $attempt = AssessmentAttempt::create([
                'id' => (string) Str::uuid(),
                'assessment_id' => $essayAssessment->id,
                'employee_id' => $staffEmp->id,
                'attempt_number' => 1,
                'started_at' => now()->subHours(2),
                'submitted_at' => now()->subHour(),
                'score' => 0,
                'passing_grade_snapshot' => 70.00,
                'status' => 'pending_manual_grading',
                'questions_snapshot' => [
                    [
                        'id' => $essayQuestion->id,
                        'question_type' => 'essay',
                        'prompt_id' => $essayQuestion->prompt_id,
                        'prompt_en' => $essayQuestion->prompt_en,
                        'points' => 100.0,
                    ],
                ],
            ]);

            AssessmentAnswer::create([
                'attempt_id' => $attempt->id,
                'question_id' => $essayQuestion->id,
                'essay_answer' => 'Segera isolasi akun terdampak, lapor ke tim IT Security, dan catat kronologi kejadian.',
                'points_earned' => 0,
            ]);
        }

        $basicAssessment = Assessment::where('code', 'ASM-BASIC-01')->first() ?? $essayAssessment;
        if ($staffEmp) {
            RemedialAssignment::firstOrCreate(
                ['employee_id' => $staffEmp->id, 'assessment_id' => $basicAssessment->id],
                [
                    'last_score' => 65.00,
                    'due_at' => now()->addDays(7)->toDateString(),
                    'status' => 'assigned',
                ]
            );
        }

        // 5. Evaluation Rubric + Practical Evaluation (untuk tab Evaluasi Praktik di Kompetensi)
        $comp = Competency::first();
        if ($comp && $staffEmp && $managerEmp) {
            $rubric = EvaluationRubric::firstOrCreate(
                ['title_id' => 'Rubrik Evaluasi Praktik Keamanan & K3'],
                [
                    'competency_id' => $comp->id,
                    'title_en' => 'Security & HSE Practical Evaluation Rubric',
                    'criteria_definitions' => json_encode([
                        ['key' => 'compliance', 'label_id' => 'Kepatuhan Prosedur', 'label_en' => 'Procedure Compliance', 'max_score' => 5],
                        ['key' => 'execution', 'label_id' => 'Ketepatan Eksekusi', 'label_en' => 'Execution Accuracy', 'max_score' => 5],
                    ]),
                    'is_active' => true,
                ]
            );

            PracticalEvaluation::firstOrCreate(
                ['employee_id' => $staffEmp->id, 'rubric_id' => $rubric->id],
                [
                    'evaluator_employee_id' => $managerEmp->id,
                    'overall_result' => 'pass',
                    'evaluator_notes' => 'Karyawan menerapkan prosedur keamanan kerja dengan konsisten.',
                    'improvement_recommendations' => 'Pertahankan kedisiplinan dokumentasi harian.',
                    'is_published_to_employee' => false,
                    'submitted_at' => now()->subDay(),
                ]
            );
        }

        // 6. HRIS Sync Log sample (agar tab Sinkronisasi & Log Sinkronisasi terisi)
        if (! HrisSyncLog::exists()) {
            HrisSyncLog::create([
                'trigger_type' => 'manual',
                'triggered_by_user_id' => $adminUser?->id,
                'status' => 'completed',
                'total_records' => 4,
                'succeeded_records' => 4,
                'failed_records' => 0,
                'skipped_records' => 0,
                'started_at' => now()->subHours(6),
                'finished_at' => now()->subHours(6)->addSeconds(2),
            ]);
        }

        // 7. System Settings default + Audit Log
        $defaultSettings = [
            'localization.default_language' => ['id', 'Bahasa default sistem'],
            'localization.timezone' => ['WIB (UTC+7)', 'Zona waktu default'],
            'localization.date_format' => ['dd MMM yyyy', 'Format tanggal tampilan'],
            'localization.number_format' => ['1.234,56', 'Format pemisah angka'],
            'storage.max_file_size' => ['25 MB', 'Batas ukuran berkas unggahan'],
            'storage.allowed_formats' => ['PDF, JPG, PNG, MP4', 'Format berkas yang diizinkan'],
            'storage.total_capacity' => ['100 GB', 'Kapasitas total penyimpanan'],
            'storage.log_retention' => ['90 hari', 'Masa simpan log audit'],
        ];

        foreach ($defaultSettings as $key => [$val, $desc]) {
            if (! SystemSetting::find($key)) {
                $setting = new SystemSetting;
                $setting->key = $key;
                $setting->value = $val;
                $setting->description = $desc;
                $setting->updated_by = $adminUser?->id;
                $setting->save();
            }
        }

        if (! AuditLog::exists() && $adminUser) {
            AuditLog::create([
                'actor_user_id' => $adminUser->id,
                'event_category' => 'system',
                'action' => 'demo_data_seeded',
                'entity_type' => 'system_setting',
                'entity_id' => null,
                'new_values' => ['seeder' => 'SuperadminDemoDataSeeder'],
                'ip_address' => '127.0.0.1',
                'user_agent' => 'Artisan CLI',
            ]);
        }
    }
}
