<?php

namespace App\Services\Assessment;

use App\Models\Assessment;
use App\Models\AssessmentAttempt;
use App\Models\AssessmentAnswer;
use App\Models\Employee;
use App\Models\LearningAssignment;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Carbon\Carbon;

class AssessmentService
{
    public function startAttempt(Assessment $assessment, Employee $employee, ?string $assignmentId = null): AssessmentAttempt
    {
        // Cek max attempts
        $existingAttemptsCount = AssessmentAttempt::where('assessment_id', $assessment->id)
            ->where('employee_id', $employee->id)
            ->count();

        if ($assessment->max_attempts > 0 && $existingAttemptsCount >= $assessment->max_attempts) {
            throw new \Exception(__('api.assessment.max_attempts_reached'), 422);
        }

        // Cek jika ada attempt yang masih in_progress
        $activeAttempt = AssessmentAttempt::where('assessment_id', $assessment->id)
            ->where('employee_id', $employee->id)
            ->where('status', 'in_progress')
            ->first();

        if ($activeAttempt) {
            // Cek apakah waktu sudah habis (time_limit_minutes)
            if ($assessment->time_limit_minutes > 0 && $activeAttempt->started_at) {
                $elapsedMinutes = Carbon::parse($activeAttempt->started_at)->diffInMinutes(Carbon::now());
                if ($elapsedMinutes >= $assessment->time_limit_minutes) {
                    // Auto submit timeout
                    $this->submitAttempt($activeAttempt);
                    // Lanjut buat attempt baru jika belum max
                    return $this->createNewAttempt($assessment, $employee, $assignmentId, $existingAttemptsCount + 1);
                }
            }
            return $activeAttempt;
        }

        return $this->createNewAttempt($assessment, $employee, $assignmentId, $existingAttemptsCount + 1);
    }

    private function createNewAttempt(Assessment $assessment, Employee $employee, ?string $assignmentId, int $attemptNumber): AssessmentAttempt
    {
        // Ambil soal & opsi
        $questions = $assessment->questions()->with('options')->where('is_active', true)->get();

        if ($assessment->randomize_questions) {
            $questions = $questions->shuffle();
        }

        $questionsSnapshot = [];
        foreach ($questions as $q) {
            $options = $q->options;
            if ($assessment->randomize_options) {
                $options = $options->shuffle();
            }

            $optsArray = [];
            foreach ($options as $opt) {
                $optsArray[] = [
                    'id' => $opt->id,
                    'option_text_id' => $opt->option_text_id,
                    'option_text_en' => $opt->option_text_en,
                    // is_correct tidak dimasukkan ke snapshot untuk mencegah cheating dari client payload
                ];
            }

            $questionsSnapshot[] = [
                'id' => $q->id,
                'question_type' => $q->question_type,
                'prompt_id' => $q->prompt_id,
                'prompt_en' => $q->prompt_en,
                'points' => (float)$q->points,
                'options' => $optsArray,
            ];
        }

        return DB::transaction(function () use ($assessment, $employee, $assignmentId, $attemptNumber, $questionsSnapshot) {
            return AssessmentAttempt::create([
                'id' => (string) Str::uuid(),
                'assessment_id' => $assessment->id,
                'employee_id' => $employee->id,
                'learning_assignment_id' => $assignmentId,
                'attempt_number' => $attemptNumber,
                'passing_grade_snapshot' => $assessment->passing_grade,
                'questions_snapshot' => $questionsSnapshot,
                'score' => 0,
                'status' => 'in_progress',
                'started_at' => Carbon::now(),
            ]);
        });
    }

    public function submitAttempt(AssessmentAttempt $attempt, array $answersInput = []): AssessmentAttempt
    {
        if ($attempt->status !== 'in_progress') {
            throw new \Exception(__('api.assessment.already_submitted'), 422);
        }

        $assessment = $attempt->assessment;

        return DB::transaction(function () use ($attempt, $assessment, $answersInput) {
            // Simpan jawaban & hitung nilai
            $totalPossiblePoints = 0;
            $earnedPoints = 0;

            $snapshotQuestions = $attempt->questions_snapshot ?? [];

            // Index soal berdasarkan ID untuk lookup cepat
            $questionIds = collect($snapshotQuestions)->pluck('id')->toArray();
            $realQuestions = \App\Models\Question::with('options')->whereIn('id', $questionIds)->get()->keyBy('id');

            // Hapus jawaban lama jika ada
            $attempt->answers()->delete();

            foreach ($snapshotQuestions as $sq) {
                $qId = $sq['id'];
                $realQ = $realQuestions[$qId] ?? null;
                $maxPoints = (float)($sq['points'] ?? 1);
                $totalPossiblePoints += $maxPoints;

                // Cari input jawaban untuk soal ini
                $inputAnswer = collect($answersInput)->firstWhere('question_id', $qId);
                $selectedOptionId = $inputAnswer['selected_option_id'] ?? null;
                $essayAnswerText = $inputAnswer['essay_answer_text'] ?? null;

                $isCorrect = false;
                $scoreAwarded = 0;

                if ($realQ) {
                    if ($realQ->question_type === 'multiple_choice' && $selectedOptionId) {
                        $correctOpt = $realQ->options->firstWhere('is_correct', true);
                        if ($correctOpt && $correctOpt->id === $selectedOptionId) {
                            $isCorrect = true;
                            $scoreAwarded = $maxPoints;
                            $earnedPoints += $maxPoints;
                        }
                    } elseif ($realQ->question_type === 'essay') {
                        // Essay default 0 sampai dinilai evaluator manual, atau auto pass jika tidak ada rubric
                        $scoreAwarded = 0; 
                    }
                }

                AssessmentAnswer::create([
                    'id' => (string) Str::uuid(),
                    'attempt_id' => $attempt->id,
                    'question_id' => $qId,
                    'selected_option_id' => $selectedOptionId,
                    'essay_answer_text' => $essayAnswerText,
                    'is_correct' => $isCorrect,
                    'score_awarded' => $scoreAwarded,
                ]);
            }

            // Hitung persentase nilai akhir
            $finalScore = $totalPossiblePoints > 0 ? ($earnedPoints / $totalPossiblePoints) * 100 : 0;
            $isPassed = $finalScore >= (float)$attempt->passing_grade_snapshot;
            $status = $isPassed ? 'passed' : 'failed';

            $attempt->update([
                'score' => round($finalScore, 2),
                'status' => $status,
                'submitted_at' => Carbon::now(),
            ]);

            // Jika terikat dengan learning assignment, update status assignment jika lulus
            if ($isPassed && $attempt->learning_assignment_id) {
                $assignment = LearningAssignment::find($attempt->learning_assignment_id);
                if ($assignment && $assignment->status !== 'completed') {
                    $assignment->update([
                        'status' => 'completed',
                        'completed_at' => Carbon::now(),
                    ]);
                }
            }

            return $attempt->fresh(['answers']);
        });
    }
}
