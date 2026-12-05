<?php

namespace Database\Seeders;

use App\Models\Assessment;
use App\Models\Question;
use App\Models\QuestionOption;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class AssessmentSeeder extends Seeder
{
    public function run(): void
    {
        $assessmentId = (string) Str::uuid();
        $assessment = Assessment::create([
            'id' => $assessmentId,
            'code' => 'ASM-BASIC-01',
            'title_id' => 'Ujian Dasar K3 & Compliance',
            'title_en' => 'Basic HSE & Compliance Assessment',
            'passing_grade' => 75.00,
            'time_limit_minutes' => 30,
            'max_attempts' => 3,
            'randomize_questions' => true,
            'randomize_options' => true,
            'show_answer_review' => true,
            'status' => 'published',
        ]);

        // Soal 1
        $q1Id = (string) Str::uuid();
        $q1 = Question::create([
            'id' => $q1Id,
            'assessment_id' => $assessment->id,
            'question_type' => 'multiple_choice',
            'prompt_id' => 'Apa tindakan pertama saat terjadi gempa bumi di dalam gedung?',
            'prompt_en' => 'What is the first action to take during an earthquake inside a building?',
            'points' => 50.00,
            'sequence_order' => 1,
            'is_active' => true,
        ]);

        QuestionOption::create([
            'id' => (string) Str::uuid(),
            'question_id' => $q1->id,
            'option_text_id' => 'Berlindung di bawah meja dan pegangan yang kuat',
            'option_text_en' => 'Take cover under a sturdy desk and hold on',
            'is_correct' => true,
            'sequence_order' => 1,
        ]);
        QuestionOption::create([
            'id' => (string) Str::uuid(),
            'question_id' => $q1->id,
            'option_text_id' => 'Menggunakan lift secepat mungkin',
            'option_text_en' => 'Use the elevator as fast as possible',
            'is_correct' => false,
            'sequence_order' => 2,
        ]);

        // Soal 2
        $q2Id = (string) Str::uuid();
        $q2 = Question::create([
            'id' => $q2Id,
            'assessment_id' => $assessment->id,
            'question_type' => 'multiple_choice',
            'prompt_id' => 'Alat pemadam api ringan (APAR) jenis serbaguna (Dry Chemical Powder) cocok untuk kelas kebakaran apa?',
            'prompt_en' => 'What class of fire is Dry Chemical Powder fire extinguisher suitable for?',
            'points' => 50.00,
            'sequence_order' => 2,
            'is_active' => true,
        ]);

        QuestionOption::create([
            'id' => (string) Str::uuid(),
            'question_id' => $q2->id,
            'option_text_id' => 'Kelas A, B, dan C',
            'option_text_en' => 'Class A, B, and C',
            'is_correct' => true,
            'sequence_order' => 1,
        ]);
        QuestionOption::create([
            'id' => (string) Str::uuid(),
            'question_id' => $q2->id,
            'option_text_id' => 'Hanya Kelas C (Listrik)',
            'option_text_en' => 'Class C (Electrical) only',
            'is_correct' => false,
            'sequence_order' => 2,
        ]);
    }
}
