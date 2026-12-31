"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, type LucideIcon } from "lucide-react";
import { useEmployeeLocale } from "@/lib/employee-locale";

type MobileNavItem = {
  active?: boolean;
  href?: string;
  icon: LucideIcon;
  id: string;
  label: string;
};

type MobileNavProps = {
  /** Elemen di kanan header: pengalih bahasa dan avatar. */
  actions?: React.ReactNode;
  /** Nama dan peran pengguna di dasar drawer. */
  footer?: React.ReactNode;
  items: MobileNavItem[];
  logoSrc?: string;
  title: string;
};

/**
 * Navigasi mobile (DOKUMENTASI-SCREENS.md baris 307-318):
 * header sticky 56 px (hamburger, judul halaman, avatar) + drawer 280 px
 * navy dengan overlay 40% yang menutup saat klik di luar atau tombol tutup.
 */
export function MobileNav({
  actions,
  footer,
  items,
  logoSrc = "/Sidebar Putih Transparan.svg",
  title,
}: MobileNavProps) {
  const { locale } = useEmployeeLocale();
  const isIndonesian = locale === "id";
  const copy = {
    close: isIndonesian ? "Tutup menu" : "Close menu",
    menu: isIndonesian ? "Buka menu navigasi" : "Open navigation menu",
    navigation: isIndonesian ? "Navigasi utama" : "Main navigation",
  };
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-border-default bg-white px-4 lg:hidden">
        <button
          aria-label={copy.menu}
          className="-ml-1 shrink-0 rounded-sm p-1 text-text-primary transition-colors hover:bg-surface-selected"
          onClick={() => setOpen(true)}
          type="button"
        >
          <Menu aria-hidden="true" className="size-6" />
        </button>
        <h1 className="min-w-0 flex-1 truncate text-base font-semibold leading-6 text-text-primary">
          {title}
        </h1>
        {actions}
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label={copy.close}
            className="absolute inset-0 bg-[#142B4A]/40"
            onClick={() => setOpen(false)}
            type="button"
          />
          <nav
            aria-label={copy.navigation}
            className="absolute inset-y-0 left-0 flex w-[280px] max-w-[85vw] flex-col overflow-y-auto bg-brand-navy text-white shadow-2xl"
          >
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

            <div className="relative shrink-0 px-6 pt-8">
              <img
                alt="Corporate LMS"
                className="h-11 w-auto"
                height={200}
                src={logoSrc}
                width={600}
              />
              <button
                aria-label={copy.close}
                className="absolute right-3 top-3 rounded-sm p-1 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                onClick={() => setOpen(false)}
                type="button"
              >
                <X aria-hidden="true" className="size-6" />
              </button>
            </div>

            <div className="relative mt-4 flex shrink-0 flex-col gap-1 px-2">
              {items.map(({ active, href, icon: Icon, id, label }) => {
                const className = `flex items-center gap-3 rounded-sm px-3 py-2 text-sm ${
                  active
                    ? "bg-brand-sidebar text-white"
                    : "text-[#E5E7EB] hover:bg-brand-sidebar"
                }`;

                return href ? (
                  <Link
                    aria-current={active ? "page" : undefined}
                    className={className}
                    href={href}
                    key={id}
                    onClick={() => setOpen(false)}
                  >
                    <Icon aria-hidden="true" className="size-4 shrink-0" />
                    <span>{label}</span>
                  </Link>
                ) : (
                  <button
                    className={`${className} w-full cursor-default text-left`}
                    disabled
                    key={id}
                    type="button"
                  >
                    <Icon aria-hidden="true" className="size-4 shrink-0" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            {footer && (
              <div className="relative mt-auto shrink-0 border-t border-white/10 px-5 py-4 text-sm">
                {footer}
              </div>
            )}
          </nav>
        </div>
      )}
    </>
  );
}
