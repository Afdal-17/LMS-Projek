"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ManagerShell } from "./manager-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { organizationService } from "@/lib/organizationService";
import { getApiErrorMessage } from "@/lib/api";

interface EmployeeRow {
  id: string;
  full_name: string;
  work_email: string;
  employment_status?: string;
  department?: { name?: string } | null;
  position?: { name?: string } | null;
}

const translations = {
  id: {
    pageTitle: "Tim Saya",
    subtitle: "Daftar anggota tim dalam cakupan akses Anda.",
    name: "Nama",
    email: "Email",
    dept: "Departemen",
    pos: "Jabatan",
    status: "Status",
    statuses: { active: "Aktif", inactive: "Nonaktif", terminated: "Berhenti" } as Record<string, string>,
    action: "Aksi",
    evaluate: "Evaluasi Praktik",
    empty: "Belum ada anggota tim yang terdaftar.",
    loading: "Memuat daftar tim...",
    loadFailed: "Gagal memuat daftar tim.",
  },
  en: {
    pageTitle: "My Team",
    subtitle: "Team members within your access scope.",
    name: "Name",
    email: "Email",
    dept: "Department",
    pos: "Position",
    status: "Status",
    statuses: { active: "Active", inactive: "Inactive", terminated: "Terminated" } as Record<string, string>,
    action: "Action",
    evaluate: "Practical Evaluation",
    empty: "No team members found.",
    loading: "Loading team...",
    loadFailed: "Failed to load team list.",
  },
} as const;

export default function ManagerTeamPage() {
  const router = useRouter();
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [rows, setRows] = useState<EmployeeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setLoading(true);
    organizationService
      .getEmployees({ per_page: 100 })
      .then((res) => setRows(res?.data ?? []))
      .catch((err) => setNotice(getApiErrorMessage(err, copy.loadFailed)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  return (
    <ManagerShell activePage="team" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
      <div className="space-y-6">
        <p className="text-sm text-text-secondary">{copy.subtitle}</p>
        {loading ? (
          <p className="text-sm text-text-secondary">{copy.loading}</p>
        ) : rows.length === 0 ? (
          <EmptyState message={copy.empty} />
        ) : (
          <div className="overflow-x-auto border-y border-border-default">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                <tr>
                  <th className="p-3">{copy.name}</th>
                  <th className="p-3">{copy.email}</th>
                  <th className="p-3">{copy.dept}</th>
                  <th className="p-3">{copy.pos}</th>
                  <th className="p-3">{copy.status}</th>
                  <th className="p-3">{copy.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {rows.map((e) => (
                  <tr key={e.id}>
                    <td className="p-3 font-semibold">{e.full_name}</td>
                    <td className="p-3 text-text-secondary">{e.work_email}</td>
                    <td className="p-3">{e.department?.name || "—"}</td>
                    <td className="p-3">{e.position?.name || "—"}</td>
                    <td className="p-3">{copy.statuses[e.employment_status || "active"] ?? e.employment_status ?? "—"}</td>
                    <td className="p-3">
                      <button
                        type="button"
                        onClick={() => router.push(`/manager/evaluations/${e.id}`)}
                        className="text-action-link hover:underline"
                      >
                        {copy.evaluate}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {notice && <Toast message={notice} type="warning" onClose={() => setNotice("")} />}
      </div>
    </ManagerShell>
  );
}
