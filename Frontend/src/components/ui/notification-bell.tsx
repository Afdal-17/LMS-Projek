"use client";

import { Bell, Check, CheckCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { reportService } from "@/lib/reportService";
import type { EmployeeLocale } from "@/lib/employee-locale";

interface NotificationItem {
  id: string;
  event_type: string;
  title: string;
  body?: string | null;
  is_read: boolean;
  sent_at?: string | null;
}

export function NotificationBell({ locale }: { locale: EmployeeLocale }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      // Ringkas: hanya 5 notifikasi terbaru; lihat /notifications untuk seluruhnya.
      const res = await reportService.getNotifications({ per_page: 5 });
      setItems(res?.data ?? []);
      setUnread(res?.meta?.unread_total ?? 0);
    } catch {
      // ignore background fetch errors
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [locale]);

  const handleMarkRead = async (id: string) => {
    try {
      await reportService.markNotificationRead(id);
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
      setUnread((prev) => Math.max(0, prev - 1));
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await reportService.markAllNotificationsRead();
      setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnread(0);
    } catch {
      // ignore
    }
  };

  const isId = locale === "id";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) fetchNotifications();
        }}
        aria-label={isId ? "Notifikasi" : "Notifications"}
        className="relative flex size-8 items-center justify-center rounded-full text-text-secondary hover:bg-surface-selected hover:text-brand-navy"
      >
        <Bell className="size-4" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 rounded-sm border border-border-default bg-white shadow-lg">
          <div className="flex items-center justify-between border-b border-border-default px-3 py-2.5">
            <span className="text-xs font-semibold text-text-primary">
              {isId ? "Notifikasi" : "Notifications"}
            </span>
            <span className="text-[11px] text-text-secondary">
              {unread} {isId ? "belum dibaca" : "unread"}
            </span>
          </div>
          <div className="max-h-80 divide-y divide-border-default overflow-y-auto">
            {loading && items.length === 0 ? (
              <p className="p-4 text-xs text-text-secondary">
                {isId ? "Memuat..." : "Loading..."}
              </p>
            ) : items.length === 0 ? (
              <p className="p-4 text-xs text-text-secondary">
                {isId ? "Belum ada notifikasi." : "No notifications yet."}
              </p>
            ) : (
              items.map((n) => (
                <div
                  key={n.id}
                  className={`flex items-start justify-between gap-2 p-3 text-xs ${
                    n.is_read ? "bg-white" : "bg-surface-selected/60"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-text-primary">{n.title}</p>
                    {n.body && <p className="mt-0.5 text-text-secondary">{n.body}</p>}
                    {n.sent_at && (
                      <p className="mt-1 text-[10px] text-text-secondary">
                        {new Date(n.sent_at).toLocaleString(isId ? "id-ID" : "en-GB")}
                      </p>
                    )}
                  </div>
                  {!n.is_read && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(n.id)}
                      title={isId ? "Tandai dibaca" : "Mark as read"}
                      className="shrink-0 rounded-sm p-1 text-action-link hover:bg-white"
                    >
                      <Check className="size-3.5" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
          <div className="flex flex-col gap-1 border-t border-border-default p-2">
            {unread > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="flex items-center justify-center gap-1.5 rounded-sm px-2 py-1.5 text-xs font-medium text-text-secondary hover:bg-surface-selected hover:text-text-primary"
              >
                <CheckCheck className="size-3.5" />
                {isId ? "Tandai semua dibaca" : "Mark all as read"}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                router.push("/notifications");
              }}
              className="rounded-sm px-2 py-1.5 text-center text-xs font-semibold text-action-link hover:bg-surface-selected"
            >
              {isId ? "Lihat semua notifikasi" : "See all notifications"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
