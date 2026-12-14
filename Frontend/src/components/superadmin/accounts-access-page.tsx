"use client";

import { useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { ChevronDown, Search } from "lucide-react";

const translations = {
  id: {
    pageTitle: "Akun & Akses",
    subtitle: "Kelola akun karyawan dan hak aksesnya.",
    tabs: {
      accounts: "Akun",
      roles: "Peran",
      permissions: "Izin",
      scope: "Cakupan Akses",
    },
    roleFilter: "Peran",
    statusFilter: "Status",
    searchPlaceholder: "Cari nama",
    accountTable: {
      name: "Nama",
      email: "Email",
      role: "Peran",
      department: "Departemen",
      status: "Status akun",
      lastLogin: "Login terakhir",
      action: "Aksi",
    },
    actions: {
      view: "Lihat",
      deactivate: "Nonaktifkan",
      activate: "Aktifkan",
    },
    statuses: {
      active: "Aktif",
      inactive: "Nonaktif",
    },
    footerNote: "Akun dibuat otomatis dari HRIS.",
    notice: (action: string, name: string) => `Aksi "${action}" untuk "${name}" belum terhubung ke backend.`,
  },
  en: {
    pageTitle: "Accounts & Access",
    subtitle: "Manage employee accounts and their access rights.",
    tabs: {
      accounts: "Accounts",
      roles: "Roles",
      permissions: "Permissions",
      scope: "Access Scope",
    },
    roleFilter: "Role",
    statusFilter: "Status",
    searchPlaceholder: "Search name",
    accountTable: {
      name: "Name",
      email: "Email",
      role: "Role",
      department: "Department",
      status: "Account status",
      lastLogin: "Last login",
      action: "Action",
    },
    actions: {
      view: "View",
      deactivate: "Deactivate",
      activate: "Activate",
    },
    statuses: {
      active: "Active",
      inactive: "Inactive",
    },
    footerNote: "Accounts are created automatically from HRIS.",
    notice: (action: string, name: string) => `Action "${action}" for "${name}" is not connected to backend yet.`,
  },
} as const;

const accountsData = [
  { name: "Nadia Putri", email: "nadia.putri@perusahaan.id", role: "Karyawan", department: "Operasional", status: "Aktif", lastLogin: "08 Des 2026, 08.10" },
  { name: "Andi Saputra", email: "andi.saputra@perusahaan.id", role: "Manajer", department: "Operasional", status: "Aktif", lastLogin: "08 Des 2026, 07.45" },
  { name: "Dewi Lestari", email: "dewi.lestari@perusahaan.id", role: "Karyawan", department: "Keuangan", status: "Aktif", lastLogin: "07 Des 2026, 16.20" },
  { name: "Fajar Pratama", email: "fajar.pratama@perusahaan.id", role: "Karyawan", department: "SDM", status: "Nonaktif", lastLogin: "Belum pernah" },
  { name: "Maya Sari", email: "maya.sari@perusahaan.id", role: "Karyawan", department: "Penjualan", status: "Nonaktif", lastLogin: "03 Des 2026, 10.05" },
];

export default function AccountsAccessPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [activeTab, setActiveTab] = useState<"accounts" | "roles" | "permissions" | "scope">("accounts");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [notice, setNotice] = useState("");

  const filteredAccounts = accountsData.filter((acc) => {
    const matchesSearch = acc.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter ? acc.role === roleFilter : true;
    const matchesStatus = statusFilter ? acc.status === statusFilter : true;
    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <SuperadminShell
      activePage="accounts"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <div className="space-y-6">
        <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

        {/* Tabs */}
        <div className="border-b border-border-default">
          <nav aria-label="Tabs" className="flex gap-8">
            {(["accounts", "roles", "permissions", "scope"] as const).map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`relative pb-3 text-sm font-medium transition-colors ${
                    isActive ? "text-text-primary" : "text-text-secondary hover:text-text-primary"
                  }`}
                  type="button"
                >
                  {copy.tabs[tab]}
                  {isActive && (
                    <span aria-hidden="true" className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-navy" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab 1: Akun */}
        {activeTab === "accounts" && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-48">
                <select
                  aria-label={copy.roleFilter}
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                >
                  <option value="">{copy.roleFilter}</option>
                  <option value="Karyawan">Karyawan</option>
                  <option value="Manajer">Manajer</option>
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
              </div>

              <div className="relative w-full sm:w-48">
                <select
                  aria-label={copy.statusFilter}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                >
                  <option value="">{copy.statusFilter}</option>
                  <option value="Aktif">Aktif</option>
                  <option value="Nonaktif">Nonaktif</option>
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
              </div>

              <div className="relative w-full sm:w-72">
                <Search aria-hidden="true" className="absolute left-3 top-3 size-4 text-text-secondary" />
                <input
                  type="text"
                  placeholder={copy.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-10 w-full rounded-sm border border-border-default bg-white pl-9 pr-3 text-sm text-text-primary outline-none focus:border-brand-navy placeholder:text-gray-400"
                />
              </div>
            </div>

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[1000px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[15%]" />
                  <col className="w-[25%]" />
                  <col className="w-[12%]" />
                  <col className="w-[14%]" />
                  <col className="w-[14%]" />
                  <col className="w-[15%]" />
                  <col className="w-[15%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.accountTable.name}</th>
                    <th className="p-3.5">{copy.accountTable.email}</th>
                    <th className="p-3.5">{copy.accountTable.role}</th>
                    <th className="p-3.5">{copy.accountTable.department}</th>
                    <th className="p-3.5">{copy.accountTable.status}</th>
                    <th className="p-3.5">{copy.accountTable.lastLogin}</th>
                    <th className="p-3.5">{copy.accountTable.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {filteredAccounts.map((acc) => {
                    const isAktif = acc.status === "Aktif";
                    return (
                      <tr key={acc.email} className="hover:bg-surface-selected/50">
                        <td className="p-3.5 font-medium">{acc.name}</td>
                        <td className="p-3.5 text-text-secondary truncate">{acc.email}</td>
                        <td className="p-3.5 text-text-secondary">{acc.role}</td>
                        <td className="p-3.5 text-text-secondary">{acc.department}</td>
                        <td className="p-3.5">
                          <span
                            className={`inline-flex rounded-sm px-2 py-0.5 text-xs font-medium ${
                              isAktif ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                            }`}
                          >
                            {acc.status}
                          </span>
                        </td>
                        <td className="p-3.5 text-text-secondary">{acc.lastLogin}</td>
                        <td className="p-3.5 space-x-3">
                          <button
                            type="button"
                            onClick={() => setNotice(copy.notice(copy.actions.view, acc.name))}
                            className="text-action-link hover:underline"
                          >
                            {copy.actions.view}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setNotice(
                                copy.notice(
                                  isAktif ? copy.actions.deactivate : copy.actions.activate,
                                  acc.name
                                )
                              )
                            }
                            className="text-action-link hover:underline"
                          >
                            {isAktif ? copy.actions.deactivate : copy.actions.activate}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <p className="text-xs text-text-secondary">{copy.footerNote}</p>
          </div>
        )}

        {/* Tab 2, 3, 4 placeholders */}
        {activeTab !== "accounts" && (
          <div className="border border-border-default p-8 text-center text-sm text-text-secondary">
            Modul tab {copy.tabs[activeTab]} siap dikonfigurasi.
          </div>
        )}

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
