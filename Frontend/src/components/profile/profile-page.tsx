"use client";

import { useState } from "react";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";

const translations = {
  id: {
    pageTitle: "Profil",
    subtitle: "Data akun Anda dikelola dari sistem kepegawaian (HRIS).",
    employeeData: "Data karyawan",
    fields: {
      fullName: "Nama lengkap",
      email: "Email kerja",
      department: "Departemen",
      jobTitle: "Jabatan",
      manager: "Manager",
      employmentStatus: "Status kerja",
    },
    employee: {
      fullName: "Rina Wulandari",
      email: "rina.wulandari@perusahaan.co.id",
      department: "Logistik",
      jobTitle: "Staf Gudang",
      manager: "Agus Pratama",
    },
    active: "Aktif",
    contactHr: "Untuk perubahan data, hubungi HR.",
    languagePreference: "Preferensi bahasa",
    indonesian: "Bahasa Indonesia",
    english: "English",
    session: "Sesi",
    logout: "Keluar",
    sessionInfo: "Anda akan keluar dari sesi di perangkat ini.",
    logoutUnavailable:
      "Fitur keluar akun belum tersedia karena layanan autentikasi belum terhubung.",
    closeNotice: "Tutup pemberitahuan",
    close: "Tutup",
  },
  en: {
    pageTitle: "Profile",
    subtitle: "Your account data is managed by the HR information system (HRIS).",
    employeeData: "Employee information",
    fields: {
      fullName: "Full name",
      email: "Work email",
      department: "Department",
      jobTitle: "Job title",
      manager: "Manager",
      employmentStatus: "Employment status",
    },
    employee: {
      fullName: "Rina Wulandari",
      email: "rina.wulandari@perusahaan.co.id",
      department: "Logistics",
      jobTitle: "Warehouse Staff",
      manager: "Agus Pratama",
    },
    active: "Active",
    contactHr: "Contact HR to update your information.",
    languagePreference: "Language preference",
    indonesian: "Bahasa Indonesia",
    english: "English",
    session: "Session",
    logout: "Log out",
    sessionInfo: "You will be signed out of this device.",
    logoutUnavailable:
      "Sign out is unavailable because the authentication service is not connected yet.",
    closeNotice: "Close notification",
    close: "Close",
  },
} as const;

export default function ProfilePage() {
  const { locale, setLocale } = useEmployeeLocale();
  const [actionNotice, setActionNotice] = useState("");
  const copy = translations[locale];

  const employeeRows = [
    { label: copy.fields.fullName, value: copy.employee.fullName },
    { label: copy.fields.email, value: copy.employee.email },
    { label: copy.fields.department, value: copy.employee.department },
    { label: copy.fields.jobTitle, value: copy.employee.jobTitle },
    { label: copy.fields.manager, value: copy.employee.manager },
  ];

  return (
    <EmployeeShell
      activePage="profile"
      locale={locale}
      onLocaleChange={(nextLocale) => {
        setLocale(nextLocale);
        setActionNotice("");
      }}
      pageTitle={copy.pageTitle}
    >
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      <section aria-labelledby="employee-data-heading" className="mt-6 max-w-[640px]">
        <h2
          className="mb-3 text-base font-semibold leading-6 text-text-primary"
          id="employee-data-heading"
        >
          {copy.employeeData}
        </h2>
        <dl>
          {employeeRows.map((row) => (
            <div
              className="grid min-h-11 grid-cols-[minmax(0,1fr)_minmax(0,2fr)] items-center gap-4 border-b border-border-default py-2 text-sm"
              key={row.label}
            >
              <dt className="text-text-secondary">{row.label}</dt>
              <dd className="break-words text-text-primary">{row.value}</dd>
            </div>
          ))}
          <div className="grid min-h-11 grid-cols-[minmax(0,1fr)_minmax(0,2fr)] items-center gap-4 border-b border-border-default py-2 text-sm">
            <dt className="text-text-secondary">{copy.fields.employmentStatus}</dt>
            <dd>
              <span className="inline-flex rounded-sm bg-[#DCFCE7] px-2 py-1 text-xs leading-[18px] text-[#15803D]">
                {copy.active}
              </span>
            </dd>
          </div>
        </dl>
        <p className="mt-2 text-xs leading-[18px] text-text-secondary">
          {copy.contactHr}
        </p>
      </section>

      <section
        aria-labelledby="language-preference-heading"
        className="mt-6 max-w-[640px] border-b border-border-default pb-4"
      >
        <h2
          className="mb-3 text-base font-semibold leading-6 text-text-primary"
          id="language-preference-heading"
        >
          {copy.languagePreference}
        </h2>
        <div className="space-y-3">
          {(
            [
              ["id", copy.indonesian],
              ["en", copy.english],
            ] as const
          ).map(([option, label]) => (
            <label
              className="flex w-fit cursor-pointer items-center gap-2 text-sm text-text-primary"
              key={option}
            >
              <input
                checked={locale === option}
                className="size-4 accent-brand-navy"
                name="preferred-language"
                onChange={() => {
                  setLocale(option);
                  setActionNotice("");
                }}
                type="radio"
                value={option}
              />
              {label}
            </label>
          ))}
        </div>
      </section>

      <section aria-labelledby="session-heading" className="mt-6 max-w-[640px]">
        <h2
          className="mb-3 text-base font-semibold leading-6 text-text-primary"
          id="session-heading"
        >
          {copy.session}
        </h2>
        <button
          className="rounded-sm border border-border-default px-3 py-2 text-sm text-text-primary hover:bg-[#F9FAFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
          onClick={() => setActionNotice(copy.logoutUnavailable)}
          type="button"
        >
          {copy.logout}
        </button>
        <p className="mt-2 text-xs leading-[18px] text-text-secondary">
          {copy.sessionInfo}
        </p>
      </section>

      {actionNotice && (
        <div
          aria-live="polite"
          className="mt-4 flex max-w-[640px] items-center justify-between gap-4 border border-border-default bg-[#F9FAFB] px-4 py-3 text-sm text-text-secondary"
          role="status"
        >
          <span>{actionNotice}</span>
          <button
            aria-label={copy.closeNotice}
            className="shrink-0 text-action-link hover:underline"
            onClick={() => setActionNotice("")}
            type="button"
          >
            {copy.close}
          </button>
        </div>
      )}
    </EmployeeShell>
  );
}
