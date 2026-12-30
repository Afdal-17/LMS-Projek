"use client";

import { useEffect, useState } from "react";
import { HrShell } from "./hr-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { organizationService } from "@/lib/organizationService";
import { getApiErrorMessage } from "@/lib/api";

interface EmpRow {
  id: string;
  full_name: string;
  work_email: string;
  employment_status?: string;
  department?: { name?: string } | null;
  position?: { name?: string } | null;
}

const translations = {
  id: {
    pageTitle: "Karyawan",
    subtitle: "Daftar karyawan dalam cakupan departemen Anda.",
    search: "Cari nama atau email...",
    name: "Nama",
    email: "Email",
    dept: "Departemen",
    pos: "Jabatan",
    status: "Status",
    statuses: { active: "Aktif", inactive: "Nonaktif", terminated: "Berhenti" } as Record<string, string>,
    empty: "Belum ada data karyawan.",
    loading: "Memuat daftar karyawan...",
    loadFailed: "Gagal memuat daftar karyawan.",
  },
  en: {
    pageTitle: "Employees",
    subtitle: "Employees within your department scope.",
    search: "Search name or email...",
    name: "Name",
    email: "Email",
    dept: "Department",
    pos: "Position",
    status: "Status",
    statuses: { active: "Active", inactive: "Inactive", terminated: "Terminated" } as Record<string, string>,
    empty: "No employees found.",
    loading: "Loading employees...",
    loadFailed: "Failed to load employees.",
  },
} as const;

export default function HrEmployeesPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [rows, setRows] = useState<EmpRow[]>([]);
  const [search, setSearch] = useState("");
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

  const filtered = rows.filter(
    (r) =>
      (r.full_name ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (r.work_email ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <HrShell activePage="employees" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
      <div className="space-y-6">
        <p className="text-sm text-text-secondary">{copy.subtitle}</p>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={copy.search}
          className="h-10 w-full max-w-xs rounded-sm border border-border-default px-3 text-sm"
        />
        {loading ? (
          <p className="text-sm text-text-secondary">{copy.loading}</p>
        ) : filtered.length === 0 ? (
          <EmptyState message={copy.empty} />
        ) : (
          <div className="overflow-x-auto border-y border-border-default">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                <tr>
                  <th className="p-3">{copy.name}</th>
                  <th className="p-3">{copy.email}</th>
                  <th className="p-3">{copy.dept}</th>
                  <th className="p-3">{copy.pos}</th>
                  <th className="p-3">{copy.status}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {filtered.map((e) => (
                  <tr key={e.id}>
                    <td className="p-3 font-semibold">{e.full_name}</td>
                    <td className="p-3 text-text-secondary">{e.work_email}</td>
                    <td className="p-3">{e.department?.name || "—"}</td>
                    <td className="p-3">{e.position?.name || "—"}</td>
                    <td className="p-3">{copy.statuses[e.employment_status || "active"] ?? e.employment_status ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {notice && <Toast message={notice} type="warning" onClose={() => setNotice("")} />}
      </div>
    </HrShell>
  );
}
