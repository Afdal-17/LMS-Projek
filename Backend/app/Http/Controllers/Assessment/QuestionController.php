<?php

namespace App\Http\Controllers\Assessment;

use App\Http\Controllers\Controller;
use App\Models\Question;
use App\Services\Audit\AuditLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class QuestionController extends Controller
{
    /** GET /api/v1/questions — bank soal lintas asesmen. */
    public function index(Request $request)
    {
        $validated = $request->validate([
            'assessment_id' => ['nullable', 'uuid'],
            'competency_id' => ['nullable', 'uuid'],
            'difficulty_level' => ['nullable', 'string', 'max:30'],
            'is_active' => ['nullable', 'boolean'],
            'q' => ['nullable', 'string', 'max:255'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $locale = $request->attributes->get('locale', 'id');

        $query = Question::with(['assessment:id,code,title_id,title_en', 'competency:id,code,name_id,name_en', 'options']);

        if (! empty($validated['assessment_id'])) {
            $query->where('assessment_id', $validated['assessment_id']);
        }
        if (! empty($validated['competency_id'])) {
            $query->where('competency_id', $validated['competency_id']);
        }
        if (! empty($validated['difficulty_level'])) {
            $query->where('difficulty_level', $validated['difficulty_level']);
        }
        if (isset($validated['is_active'])) {
            $query->where('is_active', filter_var($validated['is_active'], FILTER_VALIDATE_BOOLEAN));
        }
        if (! empty($validated['q'])) {
            $term = '%'.$validated['q'].'%';
            $query->where(fn ($q) => $q->where('prompt_id', 'like', $term)->orWhere('prompt_en', 'like', $term));
        }

        $questions = $query->orderByDesc('created_at')->paginate($validated['per_page'] ?? 50);

        return response()->json([
            'data' => $questions->getCollection()->map(fn (Question $question) => $this->transform($question, $locale)),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $locale,
                'current_page' => $questions->currentPage(),
                'per_page' => $questions->perPage(),
                'total' => $questions->total(),
                'last_page' => $questions->lastPage(),
            ],
        ]);
    }

    /** POST /api/v1/questions — tambah soal ke bank. */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'assessment_id' => ['required', 'uuid', 'exists:assessments,id'],
            'competency_id' => ['nullable', 'uuid', 'exists:competencies,id'],
            'difficulty_level' => ['nullable', 'string', 'max:30'],
            'question_type' => ['required', 'in:multiple_choice,essay,true_false'],
            'prompt_id' => ['required', 'string', 'max:255'],
            'prompt_en' => ['nullable', 'string', 'max:255'],
            'points' => ['required', 'numeric', 'min:0'],
            'sequence_order' => ['required', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
            'options' => ['nullable', 'array'],
            'options.*.option_text_id' => ['required', 'string', 'max:255'],
            'options.*.option_text_en' => ['nullable', 'string', 'max:255'],
            'options.*.is_correct' => ['required', 'boolean'],
            'options.*.sequence_order' => ['required', 'integer'],
        ]);

        $question = Question::create([
            'id' => (string) Str::uuid(),
            'assessment_id' => $validated['assessment_id'],
            'competency_id' => $validated['competency_id'] ?? null,
            'difficulty_level' => $validated['difficulty_level'] ?? null,
            'question_type' => $validated['question_type'],
            'prompt_id' => $validated['prompt_id'],
            'prompt_en' => $validated['prompt_en'] ?? $validated['prompt_id'],
            'points' => $validated['points'],
            'sequence_order' => $validated['sequence_order'],
            'is_active' => $validated['is_active'] ?? true,
        ]);

        if (! empty($validated['options'])) {
            foreach ($validated['options'] as $optionData) {
                $question->options()->create([
                    'id' => (string) Str::uuid(),
                    'option_text_id' => $optionData['option_text_id'],
                    'option_text_en' => $optionData['option_text_en'] ?? null,
                    'is_correct' => $optionData['is_correct'],
                    'sequence_order' => $optionData['sequence_order'],
                ]);
            }
        }

        app(AuditLogger::class)->record('assessment', 'question_created', 'question', $question->id, null, $validated);

        return response()->json(['data' => $question->load('options')], 201);
    }

    /** PATCH /api/v1/questions/{id} — ubah soal. */
    public function update(Request $request, string $id)
    {
        $question = Question::find($id);
        if (! $question) {
            return response()->json(['error' => ['code' => 'QUESTION_NOT_FOUND', 'message' => __('api.not_found')]], 404);
        }

        $validated = $request->validate([
            'competency_id' => ['sometimes', 'nullable', 'uuid', 'exists:competencies,id'],
            'difficulty_level' => ['sometimes', 'nullable', 'string', 'max:30'],
            'question_type' => ['sometimes', 'in:multiple_choice,essay,true_false'],
            'prompt_id' => ['sometimes', 'string', 'max:255'],
            'prompt_en' => ['sometimes', 'nullable', 'string', 'max:255'],
            'points' => ['sometimes', 'numeric', 'min:0'],
            'sequence_order' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
            'options' => ['sometimes', 'nullable', 'array'],
            'options.*.option_text_id' => ['required_with:options', 'string', 'max:255'],
            'options.*.option_text_en' => ['nullable', 'string', 'max:255'],
            'options.*.is_correct' => ['required_with:options', 'boolean'],
            'options.*.sequence_order' => ['required_with:options', 'integer'],
        ]);

        $optionsInput = $validated['options'] ?? null;
        unset($validated['options']);

        $old = $question->only(array_keys($validated));
        $question->update($validated);

        if (is_array($optionsInput)) {
            $question->options()->delete();
            foreach ($optionsInput as $optionData) {
                $question->options()->create([
                    'id' => (string) Str::uuid(),
                    'option_text_id' => $optionData['option_text_id'],
                    'option_text_en' => $optionData['option_text_en'] ?? null,
                    'is_correct' => $optionData['is_correct'],
                    'sequence_order' => $optionData['sequence_order'],
                ]);
            }
        }

        app(AuditLogger::class)->record('assessment', 'question_updated', 'question', $id, $old, $validated);

        return response()->json([
            'data' => $question->fresh(['options']),
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /** DELETE /api/v1/questions/{id} — hapus soal. */
    public function destroy(Request $request, string $id)
    {
        $question = Question::find($id);
        if (! $question) {
            return response()->json(['error' => ['code' => 'QUESTION_NOT_FOUND', 'message' => __('api.not_found')]], 404);
        }

        $old = $question->only(['id', 'prompt_id', 'question_type']);
        $question->delete();

        app(AuditLogger::class)->record('assessment', 'question_deleted', 'question', $id, $old, null);

        return response()->json([
            'data' => ['id' => $id, 'deleted' => true],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    private function transform(Question $question, string $locale): array
    {
        return [
            'id' => $question->id,
            'assessment_id' => $question->assessment_id,
            'assessment' => $locale === 'en'
                ? ($question->assessment?->title_en ?? $question->assessment?->title_id)
                : $question->assessment?->title_id,
            'question_type' => $question->question_type,
            'prompt_id' => $question->prompt_id,
            'prompt_en' => $question->prompt_en,
            'competency_id' => $question->competency_id,
            'competency_name_id' => $question->competency?->name_id,
            'competency_name_en' => $question->competency?->name_en,
            'difficulty_level' => $question->difficulty_level,
            'points' => (float) $question->points,
            'sequence_order' => $question->sequence_order,
            'is_active' => (bool) $question->is_active,
            'options' => $question->options->sortBy('sequence_order')->values()->map(fn ($o) => [
                'id' => $o->id,
                'option_text_id' => $o->option_text_id,
                'option_text_en' => $o->option_text_en,
                'is_correct' => (bool) $o->is_correct,
                'sequence_order' => (int) $o->sequence_order,
            ]),
            'created_at' => $question->created_at?->toISOString(),
        ];
    }
}
