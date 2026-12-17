"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { ManagerShell } from "@/components/manager/manager-shell";
import { SuperadminShell } from "@/components/superadmin/superadmin-shell";
import { HrShell } from "@/components/hr/hr-shell";
import { useEmployeeLocale, type EmployeeLocale } from "@/lib/employee-locale";

const translations = {
  id: {
    pageTitle: "Profil",
    pageTitleHr: "Profil & Preferensi",
    subtitle: "Data akun Anda dikelola dari sistem kepegawaian (HRIS).",
    employeeData: "Data karyawan",
    fields: {
      fullName: "Nama lengkap",
      email: "Email kerja",
      department: "Departemen",
      jobTitle: "Jabatan",
      manager: "Atasan",
      managerLabel: "Manager",
      employmentStatus: "Status kerja",
    },
    employee: {
      fullName: "Rina Wulandari",
      email: "rina.wulandari@perusahaan.co.id",
      department: "Logistik",
      jobTitle: "Staf Gudang",
      manager: "Agus Pratama",
    },
    managerData: {
      fullName: "Rina Wulandari",
      email: "rina.wulandari@perusahaan.co.id",
      department: "Logistik",
      jobTitle: "Manager",
      manager: "Hendra Wijaya",
    },
    superadminData: {
      fullName: "Rina Wibowo",
      email: "rina.wibowo@superadmin.co.id",
      department: "Operasional",
      jobTitle: "Administrator",
      manager: "Agus Pratama",
    },
    hrData: {
      fullName: "Nadia Putri",
      email: "nadia.putri@contoh.co.id",
      department: "Sumber Daya Manusia",
      jobTitle: "Staf Pengembangan SDM",
      manager: "Rina Wibowo",
    },
    active: "Aktif",
    permanentEmployee: "Karyawan tetap",
    contactHr: "Untuk perubahan data, hubungi HR.",
    contactSuperadmin: "Untuk perubahan data, hubungi Superadmin.",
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
    pageTitleHr: "Profile & Preferences",
    subtitle: "Your account data is managed by the HR information system (HRIS).",
    employeeData: "Employee information",
    fields: {
      fullName: "Full name",
      email: "Work email",
      department: "Department",
      jobTitle: "Job title",
      manager: "Manager",
      managerLabel: "Manager",
      employmentStatus: "Employment status",
    },
    employee: {
      fullName: "Rina Wulandari",
      email: "rina.wulandari@perusahaan.co.id",
      department: "Logistics",
      jobTitle: "Warehouse Staff",
      manager: "Agus Pratama",
    },
    managerData: {
      fullName: "Rina Wulandari",
      email: "rina.wulandari@perusahaan.co.id",
      department: "Logistics",
      jobTitle: "Manager",
      manager: "Hendra Wijaya",
    },
    superadminData: {
      fullName: "Rina Wibowo",
      email: "rina.wibowo@superadmin.co.id",
      department: "Operational",
      jobTitle: "Administrator",
      manager: "Agus Pratama",
    },
    hrData: {
      fullName: "Nadia Putri",
      email: "nadia.putri@contoh.co.id",
      department: "Human Resources",
      jobTitle: "HR Development Staff",
      manager: "Rina Wibowo",
    },
    active: "Active",
    permanentEmployee: "Permanent employee",
    contactHr: "Contact HR to update your information.",
    contactSuperadmin: "Contact the Superadmin to update your information.",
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
  const searchParams = useSearchParams();
  const isManager = searchParams.get("role") === "manager";
  const isSuperadmin = searchParams.get("role") === "superadmin";
  const isHr = searchParams.get("role") === "hr";
  const [actionNotice, setActionNotice] = useState("");
  const copy = translations[locale];
  const data = isSuperadmin
    ? copy.superadminData
    : isHr
      ? copy.hrData
      : isManager
        ? copy.managerData
        : copy.employee;
  // Frame: role manager & HR memakai label "Atasan"; karyawan & superadmin memakai "Manager".
  const managerRowLabel = isManager || isHr ? copy.fields.manager : copy.fields.managerLabel;
  const pageTitle = isHr ? copy.pageTitleHr : copy.pageTitle;
  const contactNote = isHr ? copy.contactSuperadmin : copy.contactHr;
  const statusValue = isHr ? copy.permanentEmployee : copy.active;
  const statusAsBadge = !isHr;

  const employeeRows = [
    { label: copy.fields.fullName, value: data.fullName },
    { label: copy.fields.email, value: data.email },
    { label: copy.fields.department, value: data.department },
    { label: copy.fields.jobTitle, value: data.jobTitle },
    { label: managerRowLabel, value: data.manager },
  ];

  const handleLocaleChange = (nextLocale: EmployeeLocale) => {
    setLocale(nextLocale);
    setActionNotice("");
  };

  const profileContent = (
    <ProfileContent
      actionNotice={actionNotice}
      contactNote={contactNote}
      copy={copy}
      employeeRows={employeeRows}
      locale={locale}
      setActionNotice={setActionNotice}
      setLocale={setLocale}
      statusAsBadge={statusAsBadge}
      statusValue={statusValue}
    />
  );

  return (
    <div lang={locale}>
      {isHr ? (
        <HrShell activePage="profile" locale={locale} onLocaleChange={handleLocaleChange} pageTitle={pageTitle}>
          {profileContent}
        </HrShell>
      ) : isSuperadmin ? (
        <SuperadminShell activePage="profile" locale={locale} onLocaleChange={handleLocaleChange} pageTitle={pageTitle}>
          {profileContent}
        </SuperadminShell>
      ) : isManager ? (
        <ManagerShell
          activePage="profile"
          locale={locale}
          onLocaleChange={handleLocaleChange}
          pageTitle={pageTitle}
        >
          {profileContent}
        </ManagerShell>
      ) : (
        <EmployeeShell
          activePage="profile"
          locale={locale}
          onLocaleChange={handleLocaleChange}
          pageTitle={pageTitle}
        >
          {profileContent}
        </EmployeeShell>
      )}
    </div>
  );
}

function ProfileContent({
  actionNotice,
  contactNote,
  copy,
  employeeRows,
  locale,
  setActionNotice,
  setLocale,
  statusAsBadge,
  statusValue,
}: {
  actionNotice: string;
  contactNote: string;
  copy: typeof translations["id"] | typeof translations["en"];
  employeeRows: { label: string; value: string }[];
  locale: "id" | "en";
  setActionNotice: (val: string) => void;
  setLocale: (locale: "id" | "en") => void;
  statusAsBadge: boolean;
  statusValue: string;
}) {
  return (
    <>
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
              {statusAsBadge ? (
                <span className="inline-flex rounded-sm bg-[#DCFCE7] px-2 py-1 text-xs leading-[18px] text-[#15803D]">
                  {statusValue}
                </span>
              ) : (
                <span className="text-text-primary">{statusValue}</span>
              )}
            </dd>
          </div>
        </dl>
        <p className="mt-2 text-xs leading-[18px] text-text-secondary">
          {contactNote}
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
    </>
  );
}
