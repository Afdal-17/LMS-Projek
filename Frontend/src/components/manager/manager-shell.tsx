import {
  Award,
  BookOpenCheck,
  ChartNoAxesColumn,
  ClipboardCheck,
  ClipboardPenLine,
  FileText,
  LayoutDashboard,
  Lightbulb,
  UserRound,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { MobileNav } from "@/components/ui/mobile-nav";
import type { EmployeeLocale } from "@/lib/employee-locale";

type ManagerPage =
  | "dashboard"
  | "team"
  | "learning"
  | "sop"
  | "assessments"
  | "evaluations"
  | "competencies"
  | "recommendations"
  | "reports"
  | "profile";

type ManagerShellProps = {
  activePage: ManagerPage;
  aside?: ReactNode;
  children: ReactNode;
  compactMobile?: boolean;
  locale: EmployeeLocale;
  onLocaleChange: (locale: EmployeeLocale) => void;
  pageTitle: string;
};

const navigation = [
  {
    id: "dashboard",
    href: "/manager/dashboard",
    idLabel: "Dashboard",
    enLabel: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "team",
    href: "/manager/team",
    idLabel: "Tim Saya",
    enLabel: "My Team",
    icon: UsersRound,
  },
  {
    id: "learning",
    href: "/manager/learning-monitoring",
    idLabel: "Pantau Pembelajaran",
    enLabel: "Learning Monitoring",
    icon: BookOpenCheck,
  },
  {
    id: "sop",
    href: "/manager/sop-compliance",
    idLabel: "Kepatuhan SOP",
    enLabel: "SOP Compliance",
    icon: FileText,
  },
  {
    id: "assessments",
    href: "/manager/assessment-results",
    idLabel: "Hasil Asesmen",
    enLabel: "Assessment Results",
    icon: ClipboardCheck,
  },
  {
    id: "evaluations",
    href: "/manager/evaluations/budi-santoso",
    idLabel: "Evaluasi Praktik",
    enLabel: "Practical Evaluation",
    icon: ClipboardPenLine,
  },
  {
    id: "competencies",
    href: "/manager/competency-matrix",
    idLabel: "Matriks Kompetensi",
    enLabel: "Competency Matrix",
    icon: Award,
  },
  {
    id: "recommendations",
    href: "/manager/recommendations",
    idLabel: "Rekomendasi",
    enLabel: "Recommendations",
    icon: Lightbulb,
  },
  {
    id: "reports",
    href: "/manager/reports",
    idLabel: "Laporan Tim",
    enLabel: "Team Reports",
    icon: ChartNoAxesColumn,
  },
  {
    id: "profile",
    href: "/profile?role=manager",
    idLabel: "Profil & Preferensi",
    enLabel: "Profile & Preferences",
    icon: UserRound,
  },
];

export function ManagerShell({
  activePage,
  aside,
  children,
  compactMobile = false,
  locale,
  onLocaleChange,
  pageTitle,
}: ManagerShellProps) {
  const isIndonesian = locale === "id";
  const copy = {
    language: isIndonesian ? "Bahasa" : "Language",
    navigation: isIndonesian ? "Navigasi utama" : "Main navigation",
    jobTitle: isIndonesian ? "Manager" : "Manager",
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
        className="gap-2"
        locale={locale}
        onLocaleChange={onLocaleChange}
      />
      <span
        aria-label="Profil Rina Wulandari"
        className="flex size-8 items-center justify-center rounded-full bg-[#F3F4F6] text-xs font-medium text-text-primary"
        role="img"
        title="Profil Rina Wulandari"
      >
        RW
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

        <div className="relative flex h-14 items-center px-5">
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
          className="relative flex gap-1 overflow-x-auto px-2 pb-3 lg:mt-5 lg:flex-col lg:overflow-visible lg:px-2"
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
              <div className="shrink-0" key={id}>
                {href ? (
                  <Link
                    aria-current={active ? "page" : undefined}
                    className={className}
                    href={href}
                  >
                    <Icon aria-hidden="true" className="size-4 shrink-0" />
                    <span>{label}</span>
                  </Link>
                ) : (
                  <button
                    className={`${className} w-full cursor-default text-left`}
                    disabled
                    type="button"
                  >
                    <Icon aria-hidden="true" className="size-4 shrink-0" />
                    <span>{label}</span>
                  </button>
                )}
              </div>
            );
          })}
        </nav>

        <div className="relative hidden px-5 pb-8 pt-8 text-sm lg:mt-auto lg:block">
          <p>Rina Wulandari</p>
          <p className="mt-1 text-xs text-[#D6E4F6]">{copy.jobTitle}</p>
        </div>
      </aside>

      <div
        className={`min-w-0 flex-1 lg:ml-[232px] ${
          aside ? "xl:grid xl:grid-cols-[minmax(0,1fr)_320px]" : ""
        }`}
      >
        <div className="min-w-0">
          {!compactMobile && (
            <MobileNav
              actions={headerActions}
              footer={
                <>
                  <p>Rina Wulandari</p>
                  <p className="mt-1 text-xs text-[#D6E4F6]">{copy.jobTitle}</p>
                </>
              }
              items={mobileItems}
              title={pageTitle}
            />
          )}

          <header className="hidden h-[88px] items-center justify-between gap-4 border-b border-border-default px-5 sm:px-8 lg:flex">
            <h1 className="text-2xl font-semibold leading-8">{pageTitle}</h1>
            {headerActions}
          </header>

          <main className="min-w-0 px-5 py-6 sm:px-8">{children}</main>
        </div>

        {aside && (
          <aside className="border-t border-border-default px-5 py-6 sm:px-8 xl:min-h-screen xl:border-l xl:border-t-0 xl:px-6">
            {aside}
          </aside>
        )}
      </div>
    </div>
  );
}
