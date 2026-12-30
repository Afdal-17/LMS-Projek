<?php

namespace App\Console\Commands;

use App\Models\LearningAssignment;
use App\Models\Notification;
use App\Services\Notification\NotificationService;
use Illuminate\Console\Command;

/**
 * Pengingat due date & overdue untuk mandatory learning (FR-NOTIF).
 */
class SendLearningReminders extends Command
{
    protected $signature = 'learning:send-reminders';

    protected $description = 'Tandai assignment overdue dan kirim pengingat due date / overdue';

    public function handle(): int
    {
        $now = now();
        $overdueCount = 0;
        $dueSoonCount = 0;

        // 1. Assignment yang melewati due_at -> tandai overdue & kirim notifikasi
        $overdueAssignments = LearningAssignment::with('employee')
            ->whereIn('status', ['assigned', 'in_progress'])
            ->whereNotNull('due_at')
            ->where('due_at', '<', $now)
            ->get();

        foreach ($overdueAssignments as $assignment) {
            $assignment->update(['status' => 'overdue']);
            $overdueCount++;

            $userId = $assignment->employee?->user_id;
            if (! $userId) {
                continue;
            }

            $alreadySentToday = Notification::where('user_id', $userId)
                ->where('event_type', 'learning_overdue')
                ->where('reference_id', $assignment->id)
                ->whereDate('created_at', $now->toDateString())
                ->exists();

            if (! $alreadySentToday) {
                app(NotificationService::class)->send(
                    userId: $userId,
                    eventType: 'learning_overdue',
                    titleId: 'Pembelajaran Wajib Terlambat',
                    titleEn: 'Mandatory Learning Overdue',
                    bodyId: 'Anda memiliki tugas pembelajaran wajib yang melewati batas waktu.',
                    bodyEn: 'You have a mandatory learning assignment past its due date.',
                    referenceType: 'learning_assignment',
                    referenceId: $assignment->id,
                );
            }
        }

        // 2. Pengingat 3 hari sebelum due_at
        $dueSoonAssignments = LearningAssignment::with('employee')
            ->whereIn('status', ['assigned', 'in_progress'])
            ->where('is_mandatory', true)
            ->whereNotNull('due_at')
            ->whereBetween('due_at', [$now, $now->copy()->addDays(3)])
            ->get();

        foreach ($dueSoonAssignments as $assignment) {
            $userId = $assignment->employee?->user_id;
            if (! $userId) {
                continue;
            }

            $alreadySentToday = Notification::where('user_id', $userId)
                ->where('event_type', 'learning_due_soon')
                ->where('reference_id', $assignment->id)
                ->whereDate('created_at', $now->toDateString())
                ->exists();

            if (! $alreadySentToday) {
                app(NotificationService::class)->send(
                    userId: $userId,
                    eventType: 'learning_due_soon',
                    titleId: 'Pengingat Tenggat Pembelajaran',
                    titleEn: 'Learning Due Date Reminder',
                    bodyId: 'Tugas pembelajaran wajib Anda akan segera jatuh tempo.',
                    bodyEn: 'Your mandatory learning assignment is due soon.',
                    referenceType: 'learning_assignment',
                    referenceId: $assignment->id,
                );
                $dueSoonCount++;
            }
        }

        $this->info("Reminders processed: overdue={$overdueCount}, due_soon={$dueSoonCount}");

        return self::SUCCESS;
    }
}
