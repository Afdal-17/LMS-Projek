<?php

namespace App\Services\Assessment;

use App\Models\Assessment;
use App\Models\AssessmentAnswer;
use App\Models\AssessmentAttempt;
use App\Models\Course;
use App\Models\Employee;
use App\Models\LearningAssignment;
use App\Models\Question;
use App\Services\Certification\CertificateService;
use App\Services\Notification\NotificationService;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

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
                'points' => (float) $q->points,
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

        return DB::transaction(function () use ($attempt, $answersInput) {
            // Simpan jawaban & hitung nilai
            $totalPossiblePoints = 0;
            $earnedPoints = 0;
            $hasEssay = false;

            $snapshotQuestions = $attempt->questions_snapshot ?? [];

            // Index soal berdasarkan ID untuk lookup cepat
            $questionIds = collect($snapshotQuestions)->pluck('id')->toArray();
            $realQuestions = Question::with('options')->whereIn('id', $questionIds)->get()->keyBy('id');

            // Hapus jawaban lama jika ada
            $attempt->answers()->delete();

            foreach ($snapshotQuestions as $sq) {
                $qId = $sq['id'];
                $realQ = $realQuestions[$qId] ?? null;
                $maxPoints = (float) ($sq['points'] ?? 1);
                $totalPossiblePoints += $maxPoints;

                // Cari input jawaban untuk soal ini
                $inputAnswer = collect($answersInput)->firstWhere('question_id', $qId);
                $selectedOptionId = $inputAnswer['selected_option_id'] ?? null;
                $essayAnswerText = $inputAnswer['essay_answer_text'] ?? null;

                $isCorrect = false;
                $scoreAwarded = 0;

                if ($realQ) {
                    if (in_array($realQ->question_type, ['multiple_choice', 'true_false'], true) && $selectedOptionId) {
                        $correctOpt = $realQ->options->firstWhere('is_correct', true);
                        if ($correctOpt && $correctOpt->id === $selectedOptionId) {
                            $isCorrect = true;
                            $scoreAwarded = $maxPoints;
                            $earnedPoints += $maxPoints;
                        }
                    } elseif ($realQ->question_type === 'essay') {
                        $hasEssay = true;
                        $scoreAwarded = 0;
                    }
                }

                AssessmentAnswer::create([
                    'attempt_id' => $attempt->id,
                    'question_id' => $qId,
                    'selected_option_id' => $selectedOptionId,
                    'essay_answer' => $essayAnswerText,
                    'is_correct' => $isCorrect,
                    'points_earned' => $scoreAwarded,
                ]);
            }

            // Hitung persentase nilai akhir
            $finalScore = $totalPossiblePoints > 0 ? ($earnedPoints / $totalPossiblePoints) * 100 : 0;

            if ($hasEssay) {
                $attempt->update([
                    'score' => round($finalScore, 2),
                    'status' => 'pending_manual_grading',
                    'submitted_at' => Carbon::now(),
                ]);

                return $attempt->fresh(['answers']);
            }

            $isPassed = $finalScore >= (float) $attempt->passing_grade_snapshot;
            $status = $isPassed ? 'passed' : 'failed';

            $attempt->update([
                'score' => round($finalScore, 2),
                'status' => $status,
                'submitted_at' => Carbon::now(),
            ]);

            $this->finalizeOutcome($attempt, $isPassed);

            return $attempt->fresh(['answers']);
        });
    }

    /**
     * Penilaian manual untuk soal essay (FR-AS-004).
     *
     * @param  array<int, array{question_id: string, score_awarded: float|int}>  $grades
     */
    public function gradeEssayAnswers(AssessmentAttempt $attempt, array $grades): AssessmentAttempt
    {
        if (! in_array($attempt->status, ['pending_manual_grading', 'submitted'], true)) {
            throw new \Exception('Attempt tidak dalam status menunggu penilaian manual.', 422);
        }

        return DB::transaction(function () use ($attempt, $grades) {
            $snapshotQuestions = collect($attempt->questions_snapshot ?? [])->keyBy('id');
            $gradeMap = collect($grades)->keyBy('question_id');

            foreach ($attempt->answers as $answer) {
                if ($gradeMap->has($answer->question_id)) {
                    $maxPoints = (float) ($snapshotQuestions[$answer->question_id]['points'] ?? 0);
                    $awarded = max(0.0, min($maxPoints, (float) $gradeMap[$answer->question_id]['score_awarded']));
                    $answer->update([
                        'points_earned' => $awarded,
                        'is_correct' => $maxPoints > 0 ? $awarded >= $maxPoints : false,
                    ]);
                }
            }

            $attempt->refresh();
            $totalPossible = $snapshotQuestions->sum(fn ($q) => (float) ($q['points'] ?? 0));
            $earned = $attempt->answers->sum(fn ($a) => (float) $a->points_earned);
            $finalScore = $totalPossible > 0 ? ($earned / $totalPossible) * 100 : 0;
            $isPassed = $finalScore >= (float) $attempt->passing_grade_snapshot;

            $attempt->update([
                'score' => round($finalScore, 2),
                'status' => $isPassed ? 'passed' : 'failed',
            ]);

            $this->finalizeOutcome($attempt, $isPassed);

            return $attempt->fresh(['answers']);
        });
    }

    private function finalizeOutcome(AssessmentAttempt $attempt, bool $isPassed): void
    {
        if ($isPassed && $attempt->learning_assignment_id) {
            $assignment = LearningAssignment::find($attempt->learning_assignment_id);
            if ($assignment && $assignment->status !== 'completed') {
                $assignment->update([
                    'status' => 'completed',
                    'completed_at' => Carbon::now(),
                ]);

                if ($assignment->employee) {
                    $course = $assignment->item_type === 'course' ? Course::find($assignment->item_id) : null;
                    app(CertificateService::class)
                        ->issueIfEligible($assignment->employee, $course, $assignment->learningPath);
                }
            }

            return;
        }

        if (! $isPassed) {
            $assessment = $attempt->assessment;
            $employee = $attempt->employee;

            if ($assessment?->remedial_course_id && $employee) {
                $exists = LearningAssignment::where('employee_id', $employee->id)
                    ->where('item_type', 'course')
                    ->where('item_id', $assessment->remedial_course_id)
                    ->whereIn('status', ['assigned', 'in_progress'])
                    ->exists();

                if (! $exists) {
                    LearningAssignment::create([
                        'id' => (string) Str::uuid(),
                        'employee_id' => $employee->id,
                        'assignment_source' => 'remedial_auto',
                        'learning_path_id' => null,
                        'item_type' => 'course',
                        'item_id' => $assessment->remedial_course_id,
                        'is_mandatory' => true,
                        'status' => 'assigned',
                        'assigned_at' => Carbon::now(),
                        'due_at' => Carbon::now()->addDays(14),
                    ]);
                }
            }

            if ($employee?->user_id) {
                app(NotificationService::class)->send(
                    userId: $employee->user_id,
                    eventType: 'assessment_failed',
                    titleId: 'Asesmen Belum Lulus',
                    titleEn: 'Assessment Failed',
                    bodyId: $assessment?->remedial_course_id
                        ? 'Anda belum lulus asesmen. Pembelajaran remedial telah ditetapkan.'
                        : 'Anda belum lulus asesmen. Silakan pelajari kembali materi dan coba ulang.',
                    bodyEn: $assessment?->remedial_course_id
                        ? 'You did not pass the assessment. A remedial course has been assigned.'
                        : 'You did not pass the assessment. Please review the materials and retry.',
                    referenceType: 'assessment',
                    referenceId: $attempt->assessment_id,
                );
            }
        }
    }
}
