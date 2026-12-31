"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCheck } from "lucide-react";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { ManagerShell } from "@/components/manager/manager-shell";
import { SuperadminShell } from "@/components/superadmin/superadmin-shell";
import { HrShell } from "@/components/hr/hr-shell";
import { EmptyState, LoadingState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { useEmployeeLocale, type EmployeeLocale } from "@/lib/employee-locale";
import { authService, type UserResponse } from "@/lib/authService";
import { reportService } from "@/lib/reportService";
import { getApiErrorMessage } from "@/lib/api";
import { useSubmitLock } from "@/lib/useSubmitLock";

const PER_PAGE = 20;

type StatusFilter = "all" | "unread";
type TypeFilter = "all" | "assignment" | "sop" | "assessment" | "certificate" | "evaluation" | "hris";

/** Kelompok event_type per jenis notifikasi (harus sinkron dengan backend). */
const eventTypeGroups: Record<Exclude<TypeFilter, "all">, string[]> = {
  assignment: [
    "learning_assignment_created",
    "learning_overdue",
    "learning_due_soon",
    "learning_reminder",
    "mandatory_assignment",
  ],
  sop: ["sop_assigned", "sop_approval_requested"],
  assessment: ["assessment_failed"],
  certificate: ["certificate_renewal_reminder"],
  evaluation: ["practical_evaluation_requested", "practical_evaluation_published"],
  hris: ["hris_sync_exception"],
};

const categoryOf = (eventType: string): Exclude<TypeFilter, "all"> | "other" => {
  for (const [key, eventTypes] of Object.entries(eventTypeGroups)) {
    if (eventTypes.includes(eventType)) return key as Exclude<TypeFilter, "all">;
  }
  return "other";
};

const translations = {
  id: {
    pageTitle: "Notifikasi",
    subtitle: "Semua notifikasi Anda: penugasan, SOP, asesmen, sertifikat, evaluasi, dan HRIS.",
    statusLabel: "Status",
    statusAll: "Semua status",
    statusUnread: "Belum dibaca",
    typeLabel: "Jenis",
    typeAll: "Semua jenis",
    types: {
      assignment: "Penugasan",
      sop: "SOP",
      assessment: "Asesmen",
      certificate: "Sertifikat",
      evaluation: "Evaluasi",
      hris: "HRIS",
      other: "Lainnya",
    } as Record<string, string>,
    unreadSummary: (count: number) => `${count} notifikasi belum dibaca`,
    markAll: "Tandai semua dibaca",
    markAllProcessing: "Memproses…",
    markRead: "Tandai dibaca",
    loadMore: "Muat lebih banyak",
    loadingMore: "Memuat…",
    empty: "Tidak ada notifikasi untuk ditampilkan.",
    loadFailed: "Gagal memuat notifikasi.",
    markFailed: "Gagal menandai notifikasi.",
    markAllDone: "Semua notifikasi sudah ditandai sebagai dibaca.",
  },
  en: {
    pageTitle: "Notifications",
    subtitle: "All your notifications: assignments, SOPs, assessments, certificates, evaluations, and HRIS.",
    statusLabel: "Status",
    statusAll: "All statuses",
    statusUnread: "Unread",
    typeLabel: "Type",
    typeAll: "All types",
    types: {
      assignment: "Assignment",
      sop: "SOP",
      assessment: "Assessment",
      certificate: "Certificate",
      evaluation: "Evaluation",
      hris: "HRIS",
      other: "Other",
    } as Record<string, string>,
    unreadSummary: (count: number) => `${count} unread notification${count === 1 ? "" : "s"}`,
    markAll: "Mark all as read",
    markAllProcessing: "Processing…",
    markRead: "Mark as read",
    loadMore: "Load more",
    loadingMore: "Loading…",
    empty: "No notifications to display.",
    loadFailed: "Failed to load notifications.",
    markFailed: "Failed to mark notification.",
    markAllDone: "All notifications have been marked as read.",
  },
} as const;

interface NotificationItem {
  id: string;
  event_type: string;
  title: string;
  body?: string | null;
  is_read: boolean;
  sent_at?: string | null;
}

export default function NotificationsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const searchParams = useSearchParams();
  const roleParam = searchParams.get("role");
  const { locked, run } = useSubmitLock();

  const [currentUser, setCurrentUser] = useState<UserResponse | null>(null);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "error" | "warning">("success");

  useEffect(() => {
    authService
      .getCurrentUser()
      .then((user) => setCurrentUser(user))
      .catch(() => setCurrentUser(null));
  }, []);

  const copy = translations[locale];

  const roleCodes = (currentUser?.roles ?? []).map((r) => r.code?.toLowerCase());
  const isSuperadmin =
    roleCodes.length > 0 ? roleCodes.includes("superadmin") || roleCodes.includes("admin") : roleParam === "superadmin";
  const isHr = roleCodes.length > 0 ? !isSuperadmin && roleCodes.includes("hr") : roleParam === "hr";
  const isManager =
    roleCodes.length > 0 && !isSuperadmin && !isHr ? roleCodes.includes("manager") : roleParam === "manager";

  /** Ambil data halaman; murni tanpa setState — pemanggil yang menerapkan hasilnya. */
  const fetchPage = async (
    targetPage: number,
    filters: { status: StatusFilter; type: TypeFilter },
  ): Promise<
    { ok: true; list: NotificationItem[]; total: number; unread: number } | { ok: false; error: unknown }
  > => {
    try {
      const res = await reportService.getNotifications({
        page: targetPage,
        per_page: PER_PAGE,
        is_read: filters.status === "unread" ? 0 : undefined,
        event_type: filters.type === "all" ? undefined : eventTypeGroups[filters.type].join(","),
      });
      return {
        ok: true,
        list: res?.data ?? [],
        total: res?.meta?.total ?? 0,
        unread: res?.meta?.unread_total ?? 0,
      };
    } catch (error) {
      return { ok: false, error };
    }
  };

  useEffect(() => {
    const signal = { cancelled: false };
    fetchPage(1, { status: statusFilter, type: typeFilter }).then((result) => {
      if (signal.cancelled) return;
      if (result.ok) {
        setItems(result.list);
        setTotal(result.total);
        setUnread(result.unread);
        setPage(1);
      } else {
        setNotice(getApiErrorMessage(result.error, copy.loadFailed));
        setNoticeType("warning");
      }
      setLoading(false);
    });
    return () => {
      signal.cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, typeFilter, locale]);

  const handleStatusChange = (value: StatusFilter) => {
    setLoading(true);
    setStatusFilter(value);
  };

  const handleTypeChange = (value: TypeFilter) => {
    setLoading(true);
    setTypeFilter(value);
  };

  const handleLocaleChange = (nextLocale: EmployeeLocale) => {
    setLoading(true);
    setNotice("");
    setLocale(nextLocale);
  };

  const handleMarkRead = async (id: string) => {
    try {
      await reportService.markNotificationRead(id);
      setUnread((prev) => Math.max(0, prev - 1));
      if (statusFilter === "unread") {
        setItems((prev) => prev.filter((n) => n.id !== id));
      } else {
        setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
      }
    } catch (err) {
      setNotice(getApiErrorMessage(err, copy.markFailed));
      setNoticeType("warning");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await reportService.markAllNotificationsRead();
      setUnread(0);
      if (statusFilter === "unread") {
        setItems([]);
        setTotal(0);
      } else {
        setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
      }
      setNotice(copy.markAllDone);
      setNoticeType("success");
    } catch (err) {
      setNotice(getApiErrorMessage(err, copy.markFailed));
      setNoticeType("warning");
    }
  };

  const handleLoadMore = async () => {
    setLoadingMore(true);
    const result = await fetchPage(page + 1, { status: statusFilter, type: typeFilter });
    if (result.ok) {
      setItems((prev) => [...prev, ...result.list]);
      setTotal(result.total);
      setUnread(result.unread);
      setPage((prev) => prev + 1);
    } else {
      setNotice(getApiErrorMessage(result.error, copy.loadFailed));
      setNoticeType("warning");
    }
    setLoadingMore(false);
  };

  const content = (
    <>
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      {notice && <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />}

      <div className="mt-6 flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-xs font-semibold text-text-secondary">
          {copy.statusLabel}
          <select
            value={statusFilter}
            onChange={(e) => handleStatusChange(e.target.value as StatusFilter)}
            className="h-10 rounded-sm border border-border-default bg-white px-3 text-sm text-text-primary"
          >
            <option value="all">{copy.statusAll}</option>
            <option value="unread">{copy.statusUnread}</option>
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold text-text-secondary">
          {copy.typeLabel}
          <select
            value={typeFilter}
            onChange={(e) => handleTypeChange(e.target.value as TypeFilter)}
            className="h-10 rounded-sm border border-border-default bg-white px-3 text-sm text-text-primary"
          >
            <option value="all">{copy.typeAll}</option>
            {(Object.keys(eventTypeGroups) as Array<Exclude<TypeFilter, "all">>).map((key) => (
              <option key={key} value={key}>
                {copy.types[key]}
              </option>
            ))}
          </select>
        </label>

        <div className="ml-auto flex items-center gap-3">
          <span className="text-xs text-text-secondary">{copy.unreadSummary(unread)}</span>
          <button
            type="button"
            onClick={() => void run(handleMarkAllRead)}
            disabled={locked || unread === 0}
            className="flex h-10 items-center gap-1.5 rounded-sm bg-brand-navy px-4 text-sm font-medium text-white hover:bg-brand-sidebar disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCheck className="size-4" />
            {locked ? copy.markAllProcessing : copy.markAll}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="mt-4">
          <LoadingState rows={4} />
        </div>
      ) : items.length === 0 ? (
        <div className="mt-4">
          <EmptyState message={copy.empty} />
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-border-default rounded-sm border border-border-default bg-white">
          {items.map((n) => {
            const category = categoryOf(n.event_type);
            return (
              <li key={n.id} className={`flex items-start justify-between gap-3 px-4 py-3 ${n.is_read ? "" : "bg-surface-selected/50"}`}>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-text-primary">{n.title}</span>
                    <span className="rounded-full bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-medium text-text-secondary">
                      {copy.types[category]}
                    </span>
                    {!n.is_read && (
                      <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-600">
                        {copy.statusUnread}
                      </span>
                    )}
                  </div>
                  {n.body && <p className="mt-1 whitespace-pre-line text-sm leading-5 text-text-secondary">{n.body}</p>}
                  {n.sent_at && (
                    <p className="mt-1.5 text-xs text-text-secondary">
                      {new Date(n.sent_at).toLocaleString(locale === "id" ? "id-ID" : "en-GB")}
                    </p>
                  )}
                </div>
                {!n.is_read && (
                  <button
                    type="button"
                    onClick={() => void handleMarkRead(n.id)}
                    className="shrink-0 text-xs font-medium text-action-link hover:underline"
                  >
                    {copy.markRead}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {!loading && items.length > 0 && items.length < total && (
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => void handleLoadMore()}
            disabled={loadingMore}
            className="h-9 rounded-sm border border-border-default bg-white px-5 text-sm font-medium text-text-primary hover:bg-surface-selected disabled:opacity-50"
          >
            {loadingMore ? copy.loadingMore : copy.loadMore}
          </button>
        </div>
      )}
    </>
  );

  return (
    <div lang={locale}>
      {isHr ? (
        <HrShell activePage="notifications" locale={locale} onLocaleChange={handleLocaleChange} pageTitle={copy.pageTitle}>
          {content}
        </HrShell>
      ) : isSuperadmin ? (
        <SuperadminShell
          activePage="notifications"
          locale={locale}
          onLocaleChange={handleLocaleChange}
          pageTitle={copy.pageTitle}
        >
          {content}
        </SuperadminShell>
      ) : isManager ? (
        <ManagerShell
          activePage="notifications"
          locale={locale}
          onLocaleChange={handleLocaleChange}
          pageTitle={copy.pageTitle}
        >
          {content}
        </ManagerShell>
      ) : (
        <EmployeeShell
          activePage="notifications"
          locale={locale}
          onLocaleChange={handleLocaleChange}
          pageTitle={copy.pageTitle}
        >
          {content}
        </EmployeeShell>
      )}
    </div>
  );
}
