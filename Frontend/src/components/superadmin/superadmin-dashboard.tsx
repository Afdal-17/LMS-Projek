"use client";

import { useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";

const translations = {
  id: {
    pageTitle: "Dashboard",
    subtitle: "Ringkasan sistem dan data perusahaan.",
    stats: {
      totalEmployees: "Total karyawan",
      activeAccounts: "Akun aktif",
      lastSync: "Sinkronisasi terakhir",
      activeMandatoryCourses: "Kursus wajib aktif",
    },
    attentionSection: "Perlu perhatian",
    attentionItems: [
      { title: "18 karyawan belum memiliki departemen", status: "Perlu dilengkapi", date: "08 Des 2026" },
      { title: "7 akun menunggu aktivasi", status: "Menunggu tindakan", date: "08 Des 2026" },
      { title: "4 SOP menunggu persetujuan", status: "Perlu ditinjau", date: "07 Des 2026" },
      { title: "2 data karyawan gagal disinkronkan", status: "Perlu diperiksa", date: "07 Des 2026" },
    ],
    systemActivity: "Aktivitas sistem",
    activities: [
      { title: "Sinkronisasi data HRIS selesai", time: "Hari ini, 08.30" },
      { title: "SOP penerimaan barang diperbarui", time: "Hari ini, 08.15" },
      { title: "12 akun karyawan baru diaktifkan", time: "Hari ini, 07.50" },
      { title: "Laporan kepatuhan bulanan dibuat", time: "Kemarin, 16.40" },
    ],
    notice: (title: string) => `Aksi untuk "${title}" belum terhubung ke backend.`,
  },
  en: {
    pageTitle: "Dashboard",
    subtitle: "System summary and company data.",
    stats: {
      totalEmployees: "Total employees",
      activeAccounts: "Active accounts",
      lastSync: "Last synchronization",
      activeMandatoryCourses: "Active mandatory courses",
    },
    attentionSection: "Needs attention",
    attentionItems: [
      { title: "18 employees without department", status: "Needs details", date: "Dec 08, 2026" },
      { title: "7 accounts awaiting activation", status: "Action required", date: "Dec 08, 2026" },
      { title: "4 SOPs awaiting approval", status: "Needs review", date: "Dec 07, 2026" },
      { title: "2 employee data sync failures", status: "Needs check", date: "Dec 07, 2026" },
    ],
    systemActivity: "System activity",
    activities: [
      { title: "HRIS data synchronization completed", time: "Today, 08:30" },
      { title: "Receiving goods SOP updated", time: "Today, 08:15" },
      { title: "12 new employee accounts activated", time: "Today, 07:50" },
      { title: "Monthly compliance report created", time: "Yesterday, 16:40" },
    ],
    notice: (title: string) => `Action for "${title}" is not connected to backend yet.`,
  },
} as const;

export default function SuperadminDashboard() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [notice, setNotice] = useState("");

  return (
    <SuperadminShell
      activePage="dashboard"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <div className="space-y-8">
        <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

        {/* Top Metric Cards */}
        <div className="grid grid-cols-2 gap-6 border-b border-border-default pb-6 lg:grid-cols-4">
          <div>
            <p className="text-xs text-text-secondary">{copy.stats.totalEmployees}</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight">1.248</p>
          </div>
          <div>
            <p className="text-xs text-text-secondary">{copy.stats.activeAccounts}</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight">1.196</p>
          </div>
          <div>
            <p className="text-xs text-text-secondary">{copy.stats.lastSync}</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight whitespace-nowrap">08 Des 2026, 08.30</p>
          </div>
          <div>
            <p className="text-xs text-text-secondary">{copy.stats.activeMandatoryCourses}</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight">24</p>
          </div>
        </div>

        {/* Needs Attention Section */}
        <section aria-labelledby="attention-heading" className="space-y-3">
          <h2 className="text-base font-semibold" id="attention-heading">
            {copy.attentionSection}
          </h2>
          <div className="divide-y divide-border-default border-y border-border-default">
            {copy.attentionItems.map((item, index) => (
              <div key={index} className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm font-medium text-text-primary">{item.title}</span>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setNotice(copy.notice(item.title))}
                    className="text-xs font-medium text-action-link hover:underline"
                  >
                    {item.status}
                  </button>
                  <span className="text-xs text-text-secondary">{item.date}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* System Activity Section */}
        <section aria-labelledby="activity-heading" className="space-y-3">
          <h2 className="text-base font-semibold" id="activity-heading">
            {copy.systemActivity}
          </h2>
          <div className="divide-y divide-border-default border-y border-border-default">
            {copy.activities.map((act, index) => (
              <div key={index} className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm text-text-primary">{act.title}</span>
                <span className="text-xs text-text-secondary">{act.time}</span>
              </div>
            ))}
          </div>
        </section>

        {notice && (
          <div aria-live="polite" className="border border-border-default bg-surface-selected px-4 py-3 text-sm text-brand-navy" role="status">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice("")} className="ml-4 font-semibold text-action-link hover:underline">
              Tutup
            </button>
          </div>
        )}
      </div>
    </SuperadminShell>
  );
}
