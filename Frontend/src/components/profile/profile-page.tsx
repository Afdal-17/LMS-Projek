"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { ManagerShell } from "@/components/manager/manager-shell";
import { SuperadminShell } from "@/components/superadmin/superadmin-shell";
import { HrShell } from "@/components/hr/hr-shell";
import { useEmployeeLocale, type EmployeeLocale } from "@/lib/employee-locale";
import { Toast } from "@/components/ui/toast";
import { authService, type UserResponse } from "@/lib/authService";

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
  const router = useRouter();
  const { locale, setLocale } = useEmployeeLocale();
  const searchParams = useSearchParams();
  const roleParam = searchParams.get("role");
  const [actionNotice, setActionNotice] = useState("");
  const [currentUser, setCurrentUser] = useState<UserResponse | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);

  useEffect(() => {
    authService
      .getCurrentUser()
      .then((user) => {
        setCurrentUser(user);
      })
      .catch(() => {
        setCurrentUser(null);
      })
      .finally(() => {
        setLoadingUser(false);
      });
  }, []);

  const copy = translations[locale];

  const roleCodes = (currentUser?.roles ?? []).map((r) => r.code?.toLowerCase());
  const isSuperadmin = roleCodes.length > 0 ? roleCodes.includes("superadmin") || roleCodes.includes("admin") : roleParam === "superadmin";
  const isHr = roleCodes.length > 0 ? !isSuperadmin && roleCodes.includes("hr") : roleParam === "hr";
  const isManager = roleCodes.length > 0 ? !isSuperadmin && !isHr && roleCodes.includes("manager") : roleParam === "manager";

  const fullName = loadingUser ? "..." : currentUser?.employee?.full_name || currentUser?.email || "—";
  const email = loadingUser ? "..." : currentUser?.employee?.work_email || currentUser?.email || "—";
  const department = loadingUser ? "..." : currentUser?.employee?.department?.name || "—";
  const jobTitle = loadingUser ? "..." : currentUser?.employee?.position?.name || currentUser?.roles?.[0]?.name || "—";
  const manager =
    loadingUser
      ? "..."
      : currentUser?.employee?.managed_by?.[0]?.full_name ||
        currentUser?.employee?.managedBy?.[0]?.full_name ||
        "—";

  // Frame: role manager & HR memakai label "Atasan"; karyawan & superadmin memakai "Manager".
  const managerRowLabel = isManager || isHr ? copy.fields.manager : copy.fields.managerLabel;
  const pageTitle = isHr ? copy.pageTitleHr : copy.pageTitle;
  const contactNote = isHr ? copy.contactSuperadmin : copy.contactHr;
  const statusValue = loadingUser
    ? "..."
    : currentUser
      ? currentUser.is_active
        ? copy.active
        : locale === "id"
          ? "Nonaktif"
          : "Inactive"
      : "—";
  const statusAsBadge = !isHr;

  const employeeRows = [
    { label: copy.fields.fullName, value: fullName },
    { label: copy.fields.email, value: email },
    { label: copy.fields.department, value: department },
    { label: copy.fields.jobTitle, value: jobTitle },
    { label: managerRowLabel, value: manager },
  ];

  const handleLocaleChange = (nextLocale: EmployeeLocale) => {
    setLocale(nextLocale);
    setActionNotice("");
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch {
      // ignore logout errors and clear local storage
      localStorage.removeItem("auth_user");
    }
    router.push("/login");
  };

  const profileContent = (
    <ProfileContent
      actionNotice={actionNotice}
      contactNote={contactNote}
      copy={copy}
      employeeRows={employeeRows}
      locale={locale}
      onLogout={handleLogout}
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
  onLogout,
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
  onLogout: () => void;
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
          onClick={onLogout}
          type="button"
        >
          {copy.logout}
        </button>
        <p className="mt-2 text-xs leading-[18px] text-text-secondary">
          {copy.sessionInfo}
        </p>
      </section>

      {actionNotice && <Toast message={actionNotice} type="warning" onClose={() => setActionNotice("")} />}
    </>
  );
}
