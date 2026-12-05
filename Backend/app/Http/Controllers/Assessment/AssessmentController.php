<?php

namespace App\Http\Controllers\Assessment;

use App\Http\Controllers\Controller;
use App\Models\Assessment;
use App\Models\AssessmentAttempt;
use App\Models\Employee;
use App\Services\Assessment\AssessmentService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AssessmentController extends Controller
{
    protected AssessmentService $assessmentService;

    public function __construct(AssessmentService $assessmentService)
    {
        $this->assessmentService = $assessmentService;
    }

    public function index(Request $request)
    {
        $query = Assessment::query();

        if ($request->has('status')) {
            $query->where('status', $request->input('status'));
        }

        $assessments = $query->orderBy('created_at', 'desc')->paginate($request->input('per_page', 15));

        return response()->json([
            'data' => $assessments->items(),
            'meta' => [
                'current_page' => $assessments->currentPage(),
                'last_page' => $assessments->lastPage(),
                'per_page' => $assessments->perPage(),
                'total' => $assessments->total(),
            ]
        ]);
    }

    public function show(Request $request, string $id)
    {
        $assessment = Assessment::with('questions.options')->findOrFail($id);

        // Jika employee biasa membaca, jangan tampilkan is_correct di options
        $employee = $request->attributes->get('current_employee');
        $isAdmin = $employee && $employee->user && $employee->user->roles()->whereIn('name', ['admin', 'super-admin'])->exists();

        $data = $assessment->toArray();
        if (!$isAdmin) {
            foreach ($data['questions'] as &$q) {
                foreach ($q['options'] as &$opt) {
                    unset($opt['is_correct']);
                }
            }
        }

        return response()->json(['data' => $data]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'code' => 'required|string|max:50|unique:assessments,code',
            'title_id' => 'required|string|max:255',
            'title_en' => 'nullable|string|max:255',
            'passing_grade' => 'required|numeric|min:0|max:100',
            'time_limit_minutes' => 'required|integer|min:0',
            'max_attempts' => 'required|integer|min:0',
            'randomize_questions' => 'boolean',
            'randomize_options' => 'boolean',
            'show_answer_review' => 'boolean',
            'remedial_course_id' => 'nullable|exists:courses,id',
            'status' => 'required|in:draft,published,archived',
            'questions' => 'nullable|array',
            'questions.*.question_type' => 'required|in:multiple_choice,essay,true_false',
            'questions.*.prompt_id' => 'required|string',
            'questions.*.prompt_en' => 'nullable|string',
            'questions.*.points' => 'required|numeric|min:0',
            'questions.*.sequence_order' => 'required|integer',
            'questions.*.options' => 'nullable|array',
            'questions.*.options.*.option_text_id' => 'required|string',
            'questions.*.options.*.option_text_en' => 'nullable|string',
            'questions.*.options.*.is_correct' => 'required|boolean',
            'questions.*.options.*.sequence_order' => 'required|integer',
        ]);

        return DB::transaction(function () use ($validated) {
            $assessmentId = (string) Str::uuid();
            $assessment = Assessment::create([
                'id' => $assessmentId,
                'code' => $validated['code'],
                'title_id' => $validated['title_id'],
                'title_en' => $validated['title_en'] ?? null,
                'passing_grade' => $validated['passing_grade'],
                'time_limit_minutes' => $validated['time_limit_minutes'],
                'max_attempts' => $validated['max_attempts'],
                'randomize_questions' => $validated['randomize_questions'] ?? false,
                'randomize_options' => $validated['randomize_options'] ?? false,
                'show_answer_review' => $validated['show_answer_review'] ?? true,
                'remedial_course_id' => $validated['remedial_course_id'] ?? null,
                'status' => $validated['status'],
            ]);

            if (!empty($validated['questions'])) {
                foreach ($validated['questions'] as $qData) {
                    $questionId = (string) Str::uuid();
                    $question = $assessment->questions()->create([
                        'id' => $questionId,
                        'question_type' => $qData['question_type'],
                        'prompt_id' => $qData['prompt_id'],
                        'prompt_en' => $qData['prompt_en'] ?? null,
                        'points' => $qData['points'],
                        'sequence_order' => $qData['sequence_order'],
                        'is_active' => true,
                    ]);

                    if (!empty($qData['options'])) {
                        foreach ($qData['options'] as $optData) {
                            $question->options()->create([
                                'id' => (string) Str::uuid(),
                                'option_text_id' => $optData['option_text_id'],
                                'option_text_en' => $optData['option_text_en'] ?? null,
                                'is_correct' => $optData['is_correct'],
                                'sequence_order' => $optData['sequence_order'],
                            ]);
                        }
                    }
                }
            }

            return response()->json(['data' => $assessment->load('questions.options')], 201);
        });
    }

    public function start(Request $request, string $id)
    {
        $assessment = Assessment::findOrFail($id);
        $employeeId = $request->attributes->get('current_employee_id');
        $employee = $employeeId ? Employee::find($employeeId) : Employee::where('user_id', $request->user()->id)->first();

        if (!$employee) {
            $employee = Employee::first(); // Fallback untuk testing jika belum di-link
        }

        $assignmentId = $request->input('learning_assignment_id');

        try {
            $attempt = $this->assessmentService->startAttempt($assessment, $employee, $assignmentId);
            return response()->json(['data' => $attempt], 201);
        } catch (\Exception $e) {
            $code = $e->getCode() >= 400 && $e->getCode() < 600 ? $e->getCode() : 422;
            return response()->json(['error' => ['code' => 'ASSESSMENT_START_FAILED', 'message' => $e->getMessage()]], $code);
        }
    }

    public function submit(Request $request, string $attemptId)
    {
        $attempt = AssessmentAttempt::findOrFail($attemptId);
        $employeeId = $request->attributes->get('current_employee_id');
        $employee = $employeeId ? Employee::find($employeeId) : Employee::where('user_id', $request->user()->id)->first();
        if (!$employee) {
            $employee = Employee::first();
        }

        $validated = $request->validate([
            'answers' => 'required|array',
            'answers.*.question_id' => 'required|exists:questions,id',
            'answers.*.selected_option_id' => 'nullable|exists:question_options,id',
            'answers.*.essay_answer_text' => 'nullable|string',
        ]);

        try {
            $updatedAttempt = $this->assessmentService->submitAttempt($attempt, $validated['answers']);
            return response()->json(['data' => $updatedAttempt]);
        } catch (\Exception $e) {
            $code = $e->getCode() >= 400 && $e->getCode() < 600 ? $e->getCode() : 422;
            return response()->json(['error' => ['code' => 'ASSESSMENT_SUBMIT_FAILED', 'message' => $e->getMessage()]], $code);
        }
    }

    public function attempts(Request $request, string $id)
    {
        $employee = $request->attributes->get('current_employee');
        if (!$employee) {
            return response()->json(['error' => ['code' => 'UNAUTHORIZED_EMPLOYEE', 'message' => __('api.auth.employee_not_found')]], 403);
        }

        $attempts = AssessmentAttempt::where('assessment_id', $id)
            ->where('employee_id', $employee->id)
            ->orderBy('attempt_number', 'desc')
            ->get();

        return response()->json(['data' => $attempts]);
    }
}
