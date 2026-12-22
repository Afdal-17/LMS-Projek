import {
  Award,
  BadgeCheck,
  BookOpen,
  ChartNoAxesColumn,
  ClipboardCheck,
  FileText,
  GraduationCap,
  LayoutDashboard,
  ListChecks,
  UserRound,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { MobileNav } from "@/components/ui/mobile-nav";
import type { EmployeeLocale } from "@/lib/employee-locale";

export type HrPage =
  | "dashboard"
  | "employees"
  | "programs"
  | "assignments"
  | "sop"
  | "assessments"
  | "competencyMatrix"
  | "evaluations"
  | "certificates"
  | "reports"
  | "profile";

type HrShellProps = {
  activePage: HrPage;
  aside?: ReactNode;
  children: ReactNode;
  locale: EmployeeLocale;
  onLocaleChange: (locale: EmployeeLocale) => void;
  pageTitle: string;
};

const navigation = [
  {
    id: "dashboard",
    href: "/hr/dashboard",
    idLabel: "Dashboard",
    enLabel: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "employees",
    href: "/hr/employees",
    idLabel: "Karyawan",
    enLabel: "Employees",
    icon: UsersRound,
  },
  {
    id: "programs",
    href: "/hr/programs",
    idLabel: "Program Pembelajaran",
    enLabel: "Learning Programs",
    icon: BookOpen,
  },
  {
    id: "assignments",
    href: "/hr/assignments",
    idLabel: "Penugasan Pelatihan",
    enLabel: "Training Assignments",
    icon: ClipboardCheck,
  },
  {
    id: "sop",
    href: "/hr/sop-compliance",
    idLabel: "Kepatuhan SOP",
    enLabel: "SOP Compliance",
    icon: ListChecks,
  },
  {
    id: "assessments",
    href: "/hr/assessment-results",
    idLabel: "Hasil Asesmen",
    enLabel: "Assessment Results",
    icon: GraduationCap,
  },
  {
    id: "competencyMatrix",
    href: "/hr/competency-matrix",
    idLabel: "Matriks dan Gap Kompetensi",
    enLabel: "Competency Matrix & Gap",
    icon: BadgeCheck,
  },
  {
    id: "evaluations",
    href: "/hr/practical-evaluations",
    idLabel: "Hasil Evaluasi Praktik",
    enLabel: "Practical Evaluation Results",
    icon: FileText,
  },
  {
    id: "certificates",
    href: "/hr/certificates",
    idLabel: "Sertifikat",
    enLabel: "Certificates",
    icon: Award,
  },
  {
    id: "reports",
    href: "/hr/reports",
    idLabel: "Laporan",
    enLabel: "Reports",
    icon: ChartNoAxesColumn,
  },
  {
    id: "profile",
    href: "/profile?role=hr",
    idLabel: "Profil & Preferensi",
    enLabel: "Profile & Preferences",
    icon: UserRound,
  },
];

export function HrShell({
  activePage,
  aside,
  children,
  locale,
  onLocaleChange,
  pageTitle,
}: HrShellProps) {
  const isIndonesian = locale === "id";
  const copy = {
    language: isIndonesian ? "Bahasa" : "Language",
    navigation: isIndonesian ? "Navigasi utama" : "Main navigation",
    jobTitle: "HR",
  };
  const mobileItems = navigation.map(({ id, href, idLabel, enLabel, icon }) => ({
    active: id === activePage,
    href,
    icon,
    id,
    label: isIndonesian ? idLabel : enLabel,
  }));
  const headerActions = (
    <div className="flex items-center gap-3 sm:gap-5">
      <LanguageSwitcher
        ariaLabel={copy.language}
        locale={locale}
        onLocaleChange={onLocaleChange}
      />
      <span
        aria-label="Profil Nadia Putri"
        className="flex size-8 items-center justify-center rounded-full bg-[#F3F4F6] text-xs font-medium text-text-primary"
        role="img"
        title="Profil Nadia Putri"
      >
        NP
      </span>
    </div>
  );

  return (
    <div className="min-h-screen bg-white lg:flex" lang={locale}>
      <aside className="hidden relative bg-brand-navy text-white lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-[232px] lg:flex-col">
        {/* Foto latar sidebar (desain baru): overlay navy, foto tampil menyeluruh */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: "url('/Sidebar.jpg')",
            backgroundPosition: "top center",
            backgroundSize: "cover",
            opacity: 0.15,
          }}
        />

        <div className="relative flex h-14 items-center px-5 shrink-0">
          <img
            alt="Corporate LMS"
            className="h-11 w-auto"
            height={200}
            src="/Sidebar.svg"
            width={600}
          />
        </div>

        <nav
          aria-label={copy.navigation}
          className="relative flex gap-1 overflow-x-auto px-2 pb-3 lg:mt-3 lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden lg:flex-1 lg:px-2 scrollbar-thin"
        >
          {navigation.map(({ id, href, idLabel, enLabel, icon: Icon }) => {
            const active = id === activePage;
            const label = isIndonesian ? idLabel : enLabel;
            const className = `flex items-center gap-3 rounded-sm px-3 py-2 text-sm ${
              active
                ? "bg-brand-sidebar text-white"
                : "text-[#E5E7EB] hover:bg-brand-sidebar"
            }`;

            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={className}
                href={href}
                key={id}
              >
                <Icon aria-hidden="true" className="size-4 shrink-0" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="relative hidden px-5 py-4 text-sm lg:mt-auto lg:block shrink-0 border-t border-white/10">
          <p>Nadia Putri</p>
          <p className="mt-1 text-xs text-[#D6E4F6]">{copy.jobTitle}</p>
        </div>
      </aside>

      <div className="min-w-0 flex-1 lg:ml-[232px]">
        <MobileNav
          actions={headerActions}
          footer={
            <>
              <p>Nadia Putri</p>
              <p className="mt-1 text-xs text-[#D6E4F6]">{copy.jobTitle}</p>
            </>
          }
          items={mobileItems}
          title={pageTitle}
        />

        <header className="hidden min-h-14 items-center justify-between gap-4 border-b border-border-default px-5 sm:px-8 lg:flex">
          <h1 className="text-xl font-semibold">{pageTitle}</h1>
          {headerActions}
        </header>

        <div className="min-w-0">
          <main className="min-w-0 px-6 py-6 sm:px-8 lg:px-10">{children}</main>
          {aside && (
            <aside className="border-t border-border-default px-6 py-6 sm:px-8 xl:border-l xl:border-t-0">
              {aside}
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
