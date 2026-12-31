<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use App\Support\Localized;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    /**
     * GET /api/v1/notifications — judul/isi mengikuti bahasa aktif.
     *
     * Query params:
     * - is_read (0|1) — filter status dibaca.
     * - event_type (string, dipisah koma) — filter jenis notifikasi.
     * - per_page (1–100, default 20).
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $locale = $request->attributes->get('locale', $user->preferred_language ?? 'id');

        $query = Notification::where('user_id', $user->id);

        if ($request->has('is_read')) {
            $query->where('is_read', filter_var($request->query('is_read'), FILTER_VALIDATE_BOOLEAN));
        }

        if ($request->filled('event_type')) {
            $eventTypes = array_values(array_filter(array_map('trim', explode(',', (string) $request->query('event_type')))));
            $query->whereIn('event_type', $eventTypes);
        }

        $perPage = min(max((int) $request->query('per_page', 20), 1), 100);
        $notifications = $query->orderByDesc('created_at')->paginate($perPage);

        $data = collect($notifications->items())->map(function (Notification $notification) use ($locale) {
            return [
                'id' => $notification->id,
                'event_type' => $notification->event_type,
                'title' => Localized::pick($notification, 'title', $locale),
                'body' => Localized::pick($notification, 'body', $locale),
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

    /**
     * POST /api/v1/notifications/read-all — tandai semua notifikasi milik pengguna sebagai sudah dibaca.
     */
    public function markAllRead(Request $request)
    {
        $updated = Notification::where('user_id', $request->user()->id)
            ->where('is_read', false)
            ->update(['is_read' => true, 'read_at' => now()]);

        return response()->json([
            'data' => ['updated' => $updated],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }
}
