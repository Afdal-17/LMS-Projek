<?php

namespace App\Http\Controllers\Assessment;

use App\Http\Controllers\Controller;
use App\Models\AssessmentAttempt;
use Illuminate\Http\Request;

class AssessmentResultController extends Controller
{
    /**
     * GET /api/v1/assessment-results — hasil attempt lintas assessment,
     * dibatasi cakupan data pengguna (global/department/team/personal).
     */
    public function index(Request $request)
    {
        $validated = $request->validate([
            'assessment_id' => ['nullable', 'uuid'],
            'result' => ['nullable', 'in:pass,fail'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $scope = $request->attributes->get('authorized_scope_type', 'personal');
        $departmentIds = $request->attributes->get('authorized_department_ids', []);
        $employeeId = $request->attributes->get('current_employee_id');
        $locale = $request->attributes->get('locale', 'id');

        $query = AssessmentAttempt::with([
            'assessment:id,title_id,title_en,passing_grade',
            'employee:id,full_name,department_id',
            'answers',
        ])
            ->whereNotNull('submitted_at')
            ->orderByDesc('submitted_at');

        match ($scope) {
            'global' => null,
            'department' => $query->whereHas('employee', fn ($q) => $q->whereIn('department_id', $departmentIds)),
            'team' => $query->whereIn('employee_id', function ($q) use ($employeeId) {
                $q->select('employee_id')
                    ->from('employee_managers')
                    ->where('manager_id', $employeeId)
                    ->whereNull('effective_to');
            }),
            default => $query->where('employee_id', $employeeId),
        };

        if (! empty($validated['assessment_id'])) {
            $query->where('assessment_id', $validated['assessment_id']);
        }

        if (! empty($validated['result'])) {
            if ($validated['result'] === 'pass') {
                $query->whereRaw('score >= passing_grade_snapshot');
            } else {
                $query->whereRaw('score < passing_grade_snapshot');
            }
        }

        $attempts = $query->paginate($validated['per_page'] ?? 20);

        $attempts->getCollection()->transform(function (AssessmentAttempt $attempt) use ($locale) {
            $essayAnswers = [];
            if ($attempt->status === 'pending_manual_grading') {
                $answersByQuestion = $attempt->answers->keyBy('question_id');
                foreach ($attempt->questions_snapshot ?? [] as $q) {
                    if (($q['question_type'] ?? '') === 'essay') {
                        $ans = $answersByQuestion[$q['id']] ?? null;
                        $essayAnswers[] = [
                            'question_id' => $q['id'],
                            'prompt' => $locale === 'en' ? ($q['prompt_en'] ?? $q['prompt_id']) : $q['prompt_id'],
                            'max_points' => (float) ($q['points'] ?? 0),
                            'essay_answer_text' => $ans?->essay_answer ?? $ans?->essay_answer_text ?? '',
                            'score_awarded' => (float) ($ans?->points_earned ?? $ans?->score_awarded ?? 0),
                        ];
                    }
                }
            }

            return [
                'id' => $attempt->id,
                'name' => $attempt->employee?->full_name,
                'assessment' => $locale === 'en'
                    ? ($attempt->assessment?->title_en ?? $attempt->assessment?->title_id)
                    : $attempt->assessment?->title_id,
                'attempt' => $attempt->attempt_number,
                'score' => round((float) $attempt->score, 1),
                'status' => $attempt->status,
                'result' => $attempt->status === 'pending_manual_grading'
                    ? 'pending'
                    : ((float) $attempt->score >= (float) $attempt->passing_grade_snapshot ? 'pass' : 'fail'),
                'date' => $attempt->submitted_at?->toDateString(),
                'essay_answers' => $essayAnswers,
            ];
        });

        return response()->json([
            'data' => $attempts->items(),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $locale,
                'scope' => $scope,
                'current_page' => $attempts->currentPage(),
                'per_page' => $attempts->perPage(),
                'total' => $attempts->total(),
                'last_page' => $attempts->lastPage(),
            ],
        ]);
    }
}
