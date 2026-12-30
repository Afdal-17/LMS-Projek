<?php

namespace App\Services\Notification;

use App\Models\Notification;
use App\Models\User;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class NotificationService
{
    public function send(
        string $userId,
        string $eventType,
        string $titleId,
        string $titleEn,
        string $bodyId,
        string $bodyEn,
        ?string $referenceType = null,
        ?string $referenceId = null,
        bool $sendEmail = true,
    ): Notification {
        $notification = Notification::create([
            'user_id' => $userId,
            'event_type' => $eventType,
            'title_id' => $titleId,
            'title_en' => $titleEn,
            'body_id' => $bodyId,
            'body_en' => $bodyEn,
            'reference_type' => $referenceType,
            'reference_id' => $referenceId,
            'channel' => $sendEmail ? 'in_app+email' : 'in_app',
            'sent_at' => now(),
        ]);

        if ($sendEmail) {
            $user = User::find($userId);
            if ($user?->email) {
                $locale = $user->preferred_locale ?? 'id';
                $subject = $locale === 'en' ? $titleEn : $titleId;
                $body = $locale === 'en' ? $bodyEn : $bodyId;
                try {
                    Mail::raw($body, function ($message) use ($user, $subject) {
                        $message->to($user->email)->subject($subject);
                    });
                } catch (\Throwable $e) {
                    Log::warning('Failed to send notification email', [
                        'user_id' => $userId,
                        'event_type' => $eventType,
                        'error' => $e->getMessage(),
                    ]);
                }
            }
        }

        return $notification;
    }
}
