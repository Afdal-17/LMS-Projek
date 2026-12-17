"use client";

import { HrShell } from "./hr-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";

const translations = {
  id: {
    pageTitle: "Dashboard HR",
    subtitle: "Ringkasan kepatuhan pelatihan perusahaan.",
    stats: {
      mandatoryCompletion: "Penyelesaian wajib",
      sopConfirmation: "Konfirmasi SOP",
      expiringCertificates: "Sertifikat segera berakhir",
      inactiveEmployees: "Karyawan belum aktif",
    },
    actionRequired: "Perlu tindakan",
    actionItems: [
      { label: "Pelatihan wajib lewat tenggat", value: "16 penugasan" },
      { label: "SOP belum dikonfirmasi", value: "24 karyawan" },
      { label: "Sertifikat berakhir dalam 30 hari", value: "12 sertifikat" },
      { label: "Akun karyawan belum aktif", value: "8 karyawan" },
    ],
    completionPerDepartment: "Penyelesaian per departemen",
    departments: [
      { name: "Operasional", percentage: 88 },
      { name: "Keuangan", percentage: 84 },
      { name: "Teknologi", percentage: 80 },
      { name: "Layanan", percentage: 76 },
    ],
  },
  en: {
    pageTitle: "HR Dashboard",
    subtitle: "Company training compliance summary.",
    stats: {
      mandatoryCompletion: "Mandatory completion",
      sopConfirmation: "SOP confirmation",
      expiringCertificates: "Certificates expiring soon",
      inactiveEmployees: "Inactive employees",
    },
    actionRequired: "Needs action",
    actionItems: [
      { label: "Overdue mandatory training", value: "16 assignments" },
      { label: "Unconfirmed SOP", value: "24 employees" },
      { label: "Certificates expiring in 30 days", value: "12 certificates" },
      { label: "Inactive employee accounts", value: "8 employees" },
    ],
    completionPerDepartment: "Completion per department",
    departments: [
      { name: "Operational", percentage: 88 },
      { name: "Finance", percentage: 84 },
      { name: "Technology", percentage: 80 },
      { name: "Service", percentage: 76 },
    ],
  },
} as const;

export default function HrDashboard() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];

  const stats = [
    { label: copy.stats.mandatoryCompletion, value: "82%", color: "text-text-primary" },
    { label: copy.stats.sopConfirmation, value: "91%", color: "text-emerald-600" },
    { label: copy.stats.expiringCertificates, value: "12", color: "text-red-700" },
    { label: copy.stats.inactiveEmployees, value: "8", color: "text-red-500", highlighted: true },
  ];

  return (
    <HrShell
      activePage="dashboard"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <div className="space-y-8">
        <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

        {/* Kartu ringkasan angka */}
        <div className="grid grid-cols-2 gap-6 border-b border-border-default pb-6 lg:grid-cols-4">
          {stats.map((stat) => (
            <div className="relative" key={stat.label}>
              {stat.highlighted && (
                <span
                  aria-hidden="true"
                  className="absolute -inset-x-3 -inset-y-2 rounded-md bg-[#F9FAFB]"
                />
              )}
              <div className="relative">
                <p className="text-xs text-text-secondary">{stat.label}</p>
                <p className={`mt-1 text-3xl font-semibold tracking-tight ${stat.color}`}>
                  {stat.value}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Panel: Perlu tindakan */}
          <section aria-labelledby="action-required-heading" className="rounded-md border border-border-default">
            <h2
              className="border-b border-border-default bg-[#F9FAFB] px-4 py-3 text-sm font-semibold text-text-primary"
              id="action-required-heading"
            >
              {copy.actionRequired}
            </h2>
            <div className="divide-y divide-border-default">
              {copy.actionItems.map((item) => (
                <div className="flex items-center justify-between gap-4 px-4 py-3.5" key={item.label}>
                  <span className="text-sm font-medium text-text-secondary">{item.label}</span>
                  <span className="whitespace-nowrap text-sm font-semibold text-text-primary">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Panel: Penyelesaian per departemen */}
          <section aria-labelledby="department-completion-heading" className="rounded-md border border-border-default">
            <h2
              className="border-b border-border-default bg-[#F9FAFB] px-4 py-3 text-sm font-semibold text-text-primary"
              id="department-completion-heading"
            >
              {copy.completionPerDepartment}
            </h2>
            <div className="space-y-4 px-4 py-4">
              {copy.departments.map((dept) => (
                <div key={dept.name}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-text-primary">{dept.name}</span>
                    <span className="font-semibold text-text-primary">{dept.percentage}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                    <div
                      aria-hidden="true"
                      className="h-full rounded-full bg-brand-navy"
                      style={{ width: `${dept.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </HrShell>
  );
}
