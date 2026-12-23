<?php

namespace App\Console\Commands;

use App\Models\Certificate;
use App\Models\Notification;
use Illuminate\Console\Command;

/**
 * Scheduler harian (certification spec 1.4):
 * - sertifikat lewat masa berlaku → status expired (histori dipertahankan)
 * - sertifikat yang akan kedaluwarsa dalam 30 hari → notifikasi renewal
 */
class ExpireCertificates extends Command
{
    protected $signature = 'certificates:expire {--renewal-window=30 : Hari sebelum kedaluwarsa untuk pengingat}';

    protected $description = 'Tandai sertifikat kedaluwarsa dan kirim pengingat renewal';

    public function handle(): int
    {
        $expired = Certificate::where('status', 'active')
            ->whereNotNull('expires_at')
            ->where('expires_at', '<', now())
            ->update(['status' => 'expired', 'updated_at' => now()]);

        $window = (int) $this->option('renewal-window');

        $expiring = Certificate::with('employee:id,user_id,full_name')
            ->where('status', 'active')
            ->whereNotNull('expires_at')
            ->whereBetween('expires_at', [now(), now()->addDays($window)])
            ->get();

        $reminders = 0;

        foreach ($expiring as $certificate) {
            $userId = $certificate->employee?->user_id;
            if (! $userId) {
                continue;
            }

            $exists = Notification::where('user_id', $userId)
                ->where('event_type', 'certificate_renewal_reminder')
                ->where('reference_type', 'certificate')
                ->where('reference_id', $certificate->id)
                ->exists();

            if ($exists) {
                continue;
            }

            Notification::create([
                'user_id' => $userId,
                'event_type' => 'certificate_renewal_reminder',
                'title_id' => 'Pengingat Perpanjangan Sertifikat',
                'title_en' => 'Certificate Renewal Reminder',
                'body_id' => "Sertifikat {$certificate->verification_id} akan kedaluwarsa pada "
                    .$certificate->expires_at->format('d-m-Y').'. Silakan lakukan renewal.',
                'body_en' => "Certificate {$certificate->verification_id} expires on "
                    .$certificate->expires_at->format('d-m-Y').'. Please renew it.',
                'reference_type' => 'certificate',
                'reference_id' => $certificate->id,
                'channel' => 'in_app',
                'is_read' => false,
                'sent_at' => now(),
            ]);

            $reminders++;
        }

        $this->info("Expired: {$expired} | Reminder terkirim: {$reminders}");

        return self::SUCCESS;
    }
}
