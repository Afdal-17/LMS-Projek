<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\AssessmentAttempt;
use App\Models\CourseProgress;
use App\Models\SopAcknowledgement;
use Illuminate\Http\Request;

class HistoryController extends Controller
{
    /**
     * GET /api/v1/my/history — feed riwayat aktivitas milik sendiri
     * (attempt assessment, penyelesaian course, acknowledgement SOP).
     */
    public function my(Request $request)
    {
        $employeeId = $request->attributes->get('current_employee_id');
        $locale = $request->attributes->get('locale', 'id');

        if (! $employeeId) {
            return response()->json([
                'data' => [],
                'meta' => ['timestamp' => now()->toISOString(), 'locale' => $locale, 'total' => 0],
            ]);
        }

        $items = collect();

        AssessmentAttempt::with('assessment:id,title_id,title_en')
            ->where('employee_id', $employeeId)
            ->whereNotNull('submitted_at')
            ->orderByDesc('submitted_at')
            ->limit(50)
            ->get()
            ->each(function (AssessmentAttempt $attempt) use ($items, $locale) {
                $items->push([
                    'type' => 'assessment',
                    'title' => $locale === 'en'
                        ? ($attempt->assessment?->title_en ?? $attempt->assessment?->title_id)
                        : $attempt->assessment?->title_id,
                    'result' => (float) $attempt->score >= (float) $attempt->passing_grade_snapshot
                        ? 'passed' : 'failed',
                    'score' => round((float) $attempt->score, 1),
                    'date' => $attempt->submitted_at?->toISOString(),
                ]);
            });

        CourseProgress::with('course:id,title_id,title_en')
            ->where('employee_id', $employeeId)
            ->where('status', 'completed')
            ->orderByDesc('completed_at')
            ->limit(50)
            ->get()
            ->each(function (CourseProgress $progress) use ($items, $locale) {
                $items->push([
                    'type' => 'course',
                    'title' => $locale === 'en'
                        ? ($progress->course?->title_en ?? $progress->course?->title_id)
                        : $progress->course?->title_id,
                    'result' => 'completed',
                    'score' => round((float) $progress->progress_percentage, 1),
                    'date' => $progress->completed_at?->toISOString(),
                ]);
            });

        SopAcknowledgement::with('sopVersion.sop:id,sop_code,title_id,title_en')
            ->where('employee_id', $employeeId)
            ->orderByDesc('acknowledged_at')
            ->limit(50)
            ->get()
            ->each(function (SopAcknowledgement $ack) use ($items, $locale) {
                $sop = $ack->sopVersion?->sop;

                $items->push([
                    'type' => 'sop',
                    'title' => $locale === 'en'
                        ? ($sop?->title_en ?? $sop?->title_id)
                        : $sop?->title_id,
                    'result' => 'confirmed',
                    'score' => null,
                    'date' => $ack->acknowledged_at?->toISOString(),
                ]);
            });

        $items = $items->filter(fn ($item) => $item['date'] !== null)
            ->sortByDesc('date')
            ->take(100)
            ->values();

        return response()->json([
            'data' => $items,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $locale,
                'total' => $items->count(),
            ],
        ]);
    }
}
