<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    /**
     * GET /api/v1/notifications — judul/isi mengikuti bahasa aktif.
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $locale = $request->attributes->get('locale', $user->preferred_language ?? 'id');

        $notifications = Notification::where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->paginate(20);

        $data = collect($notifications->items())->map(function (Notification $notification) use ($locale) {
            return [
                'id' => $notification->id,
                'event_type' => $notification->event_type,
                'title' => \App\Support\Localized::pick($notification, 'title', $locale),
                'body' => \App\Support\Localized::pick($notification, 'body', $locale),
                'reference_type' => $notification->reference_type,
                'reference_id' => $notification->reference_id,
                'channel' => $notification->channel,
                'is_read' => $notification->is_read,
                'sent_at' => $notification->sent_at?->toISOString(),
            ];
        });

        return response()->json([
            'data' => $data,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $locale,
                'current_page' => $notifications->currentPage(),
                'per_page' => $notifications->perPage(),
                'total' => $notifications->total(),
                'unread_total' => Notification::where('user_id', $user->id)->where('is_read', false)->count(),
            ],
        ]);
    }

    /**
     * POST /api/v1/notifications/{id}/read
     */
    public function markRead(Request $request, string $id)
    {
        $notification = Notification::where('user_id', $request->user()->id)->findOrFail($id);

        if (! $notification->is_read) {
            $notification->update(['is_read' => true, 'read_at' => now()]);
        }

        return response()->json([
            'data' => ['id' => $notification->id, 'is_read' => true],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }
}
