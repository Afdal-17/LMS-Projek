<?php

namespace Tests\Feature;

use App\Models\Notification;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NotificationTest extends TestCase
{
    use RefreshDatabase;

    private function createNotification(User $user, array $attributes = []): Notification
    {
        return Notification::create(array_merge([
            'user_id' => $user->id,
            'event_type' => 'learning_assignment_created',
            'title_id' => 'Penugasan Pembelajaran Baru',
            'title_en' => 'New Learning Assignment',
            'body_id' => 'Tugas baru untuk Anda.',
            'body_en' => 'A new assignment for you.',
            'channel' => 'in_app',
            'is_read' => false,
            'sent_at' => now(),
        ], $attributes));
    }

    public function test_user_can_mark_all_notifications_as_read(): void
    {
        $this->seed();
        $user = User::where('email', 'admin@lms.local')->firstOrFail();
        $other = User::where('email', 'hr.manager@lms.local')->firstOrFail();

        // Buang notifikasi demo agar hitungan deterministik.
        Notification::where('user_id', $user->id)->delete();

        $this->createNotification($user);
        $this->createNotification($user, ['event_type' => 'sop_assigned']);
        $otherNotification = $this->createNotification($other, ['event_type' => 'sop_assigned']);

        $response = $this->actingAs($user)->postJson('/api/v1/notifications/read-all');

        $response->assertOk();
        $response->assertJsonPath('data.updated', 2);

        $this->assertSame(0, Notification::where('user_id', $user->id)->where('is_read', false)->count());
        $this->assertFalse($otherNotification->fresh()->is_read);
    }

    public function test_notification_list_filters_by_read_status_and_event_type(): void
    {
        $this->seed();
        $user = User::where('email', 'admin@lms.local')->firstOrFail();
        $other = User::where('email', 'hr.manager@lms.local')->firstOrFail();

        Notification::where('user_id', $user->id)->delete();

        $this->createNotification($user, ['event_type' => 'sop_assigned']);
        $this->createNotification($user, ['event_type' => 'assessment_failed', 'is_read' => true, 'read_at' => now()]);
        $this->createNotification($user, ['event_type' => 'hris_sync_exception']);
        $this->createNotification($other, ['event_type' => 'sop_assigned']);

        $unread = $this->actingAs($user)->getJson('/api/v1/notifications?is_read=0');
        $unread->assertOk();
        $this->assertEqualsCanonicalizing(
            ['sop_assigned', 'hris_sync_exception'],
            collect($unread->json('data'))->pluck('event_type')->all()
        );

        $sopOnly = $this->actingAs($user)->getJson('/api/v1/notifications?event_type=sop_assigned,learning_overdue');
        $sopOnly->assertOk();
        $this->assertSame(['sop_assigned'], collect($sopOnly->json('data'))->pluck('event_type')->all());
        // Notifikasi milik pengguna lain tidak ikut muncul (scope per user).
        $this->assertSame(1, $sopOnly->json('meta.total'));
    }
}
