"use client";

import {
  Award,
  BookOpen,
  Building2,
  ChartNoAxesColumn,
  ClipboardCheck,
  Database,
  FileBadge,
  FileText,
  KeyRound,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  UserRound,
  Waypoints,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { MobileNav } from "@/components/ui/mobile-nav";
import { NotificationBell } from "@/components/ui/notification-bell";
import type { EmployeeLocale } from "@/lib/employee-locale";
import { getCachedAuthUser, getUserDisplayInfo, type UserResponse } from "@/lib/authService";

type SuperadminPage =
  | "dashboard"
  | "organization"
  | "accounts"
  | "sop"
  | "learning-management"
  | "learning-path"
  | "assessments"
  | "competencies"
  | "certifications"
  | "hris-integration"
  | "reports"
  | "system"
  | "profile"
  | "notifications";

type SuperadminShellProps = {
  activePage: SuperadminPage;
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
    href: "/superadmin/dashboard",
    idLabel: "Dashboard",
    enLabel: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "organization",
    href: "/superadmin/organization",
    idLabel: "Organisasi",
    enLabel: "Organization",
    icon: Building2,
  },
  {
    id: "accounts",
    href: "/superadmin/accounts",
    idLabel: "Akun & Akses",
    enLabel: "Accounts & Access",
    icon: KeyRound,
  },
  {
    id: "sop",
    href: "/superadmin/sop",
    idLabel: "Manajemen SOP",
    enLabel: "SOP Management",
    icon: FileText,
  },
  {
    id: "learning-management",
    href: "/superadmin/learning-management",
    idLabel: "Manajemen Pembelajaran",
    enLabel: "Learning Management",
    icon: BookOpen,
  },
  {
    id: "learning-path",
    href: "/superadmin/learning-path",
    idLabel: "Jalur Belajar",
    enLabel: "Learning Paths",
    icon: Waypoints,
  },
  {
    id: "assessments",
    href: "/superadmin/assessments",
    idLabel: "Asesmen",
    enLabel: "Assessments",
    icon: ClipboardCheck,
  },
  {
    id: "competencies",
    href: "/superadmin/competencies",
    idLabel: "Kompetensi",
    enLabel: "Competencies",
    icon: Award,
  },
  {
    id: "certifications",
    href: "/superadmin/certifications",
    idLabel: "Sertifikasi",
    enLabel: "Certifications",
    icon: FileBadge,
  },
  {
    id: "hris-integration",
    href: "/superadmin/hris-integration",
    idLabel: "Integrasi HRIS",
    enLabel: "HRIS Integration",
    icon: Database,
  },
  {
    id: "reports",
    href: "/superadmin/reports",
    idLabel: "Laporan",
    enLabel: "Reports",
    icon: ChartNoAxesColumn,
  },
  {
    id: "system",
    href: "/superadmin/system",
    idLabel: "Sistem",
    enLabel: "System",
    icon: Settings,
  },
  {
    id: "profile",
    href: "/profile?role=superadmin",
    idLabel: "Profil & Preferensi",
    enLabel: "Profile & Preferences",
    icon: UserRound,
  },
];

export function SuperadminShell({
  activePage,
  aside,
  children,
  compactMobile = false,
  locale,
  onLocaleChange,
  pageTitle,
}: SuperadminShellProps) {
  const isIndonesian = locale === "id";
  const [user, setUser] = useState<UserResponse | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    setUser(getCachedAuthUser());
  }, []);
  const { displayName, jobTitle, initials } = getUserDisplayInfo(user, "Superadmin", "Superadmin");
  const copy = {
    language: isIndonesian ? "Bahasa" : "Language",
    navigation: isIndonesian ? "Navigasi utama" : "Main navigation",
    jobTitle,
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
      <NotificationBell locale={locale} />
      <span
        aria-label={`Profil ${displayName}`}
        className="flex size-8 items-center justify-center rounded-full bg-[#F3F4F6] text-xs font-medium text-text-primary"
        role="img"
        title={`Profil ${displayName}`}
      >
        {initials}
      </span>
    </div>
  );

  return (
    <div className="min-h-screen bg-white lg:flex" lang={locale}>
      <aside className={`hidden relative bg-brand-navy text-white transition-all duration-200 lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:flex-col ${collapsed ? "lg:w-[72px]" : "lg:w-[232px]"}`}>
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

        <div className="relative flex h-14 items-center justify-between px-4 shrink-0">
          {!collapsed && (
            <img
              alt="Corporate LMS"
              className="h-11 w-auto"
              height={200}
              src="/Sidebar.svg"
              width={600}
            />
          )}
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="rounded-sm p-1.5 text-[#D6E4F6] hover:bg-brand-sidebar hover:text-white"
          >
            {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
          </button>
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
                className={`${className} ${collapsed ? "justify-center px-2" : ""}`}
                href={href}
                key={id}
                title={label}
              >
                <Icon aria-hidden="true" className="size-4 shrink-0" />
                {!collapsed && <span>{label}</span>}
              </Link>
            );
          })}
        </nav>

        {!collapsed && (
          <div className="relative hidden px-5 py-4 text-sm lg:mt-auto lg:block shrink-0 border-t border-white/10">
            <p>{displayName}</p>
            <p className="mt-1 text-xs text-[#D6E4F6]">{copy.jobTitle}</p>
          </div>
        )}
      </aside>

      <div className={`min-w-0 flex-1 transition-all duration-200 ${collapsed ? "lg:ml-[72px]" : "lg:ml-[232px]"}`}>
        {!compactMobile && (
          <MobileNav
            actions={headerActions}
            footer={
              <>
                <p>{displayName}</p>
                <p className="mt-1 text-xs text-[#D6E4F6]">{copy.jobTitle}</p>
              </>
            }
            items={mobileItems}
            title={pageTitle}
          />
        )}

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
