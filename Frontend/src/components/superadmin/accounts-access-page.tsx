"use client";

import { useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { ModalForm } from "@/components/ui/modal-form";
import { Toast } from "@/components/ui/toast";
import { ChevronDown, Search, Check } from "lucide-react";

const translations = {
  id: {
    pageTitle: "Akun & Akses",
    accountSubtitle: "Kelola akun karyawan dan hak aksesnya.",
    roleSubtitle: "Daftar peran dan jumlah pengguna di setiap peran.",
    permissionSubtitle: "Izin yang dimiliki setiap peran.",
    scopeSubtitle: "Batas data yang bisa dilihat setiap peran.",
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
    rolesTable: {
      name: "Nama peran",
      description: "Deskripsi",
      usersCount: "Jumlah pengguna",
      status: "Status",
      action: "Aksi",
    },
    addRole: "Tambah peran",
    editRole: "Ubah",
    actions: {
      view: "Lihat",
      deactivate: "Nonaktifkan",
      activate: "Aktifkan",
    },
    statuses: {
      active: "Aktif",
      inactive: "Nonaktif",
    },
    moduleFilter: "Modul",
    scopeFilter: "Peran",
    scopeTypeFilter: "Cakupan",
    scopeTable: {
      role: "Peran",
      scope: "Cakupan",
      departments: "Departemen yang dicakup",
      teams: "Tim yang dicakup",
      status: "Status",
      action: "Aksi",
    },
    permissionTable: {
      permission: "Izin",
      superadmin: "Superadmin",
      hr: "HR",
      manager: "Manager",
      employee: "Karyawan",
    },
    footerNote: "Akun dibuat otomatis dari HRIS.",
    notice: (action: string, name: string) => `Aksi "${action}" untuk "${name}" belum terhubung ke backend.`,
    addRoleTitle: "Tambah Peran Baru",
    roleNameLabel: "Nama Peran",
    roleNamePlaceholder: "Masukkan nama peran",
    roleDescLabel: "Deskripsi",
    roleDescPlaceholder: "Masukkan deskripsi",
    addRoleSuccess: "Peran baru berhasil ditambahkan.",
    statusChanged: (name: string, reason?: string) =>
      `Berhasil mengubah status akun ${name}${reason ? ` (Alasan: ${reason})` : ""}.`,
    confirmDeactivateTitle: "Konfirmasi penonaktifan",
    confirmActivateTitle: "Konfirmasi pengaktifan",
    confirmDeactivateMessage: (name: string) => `Apakah Anda yakin ingin menonaktifkan akun ${name}?`,
    confirmActivateMessage: (name: string) => `Apakah Anda yakin ingin mengaktifkan kembali akun ${name}?`,
  },
  en: {
    pageTitle: "Accounts & Access",
    accountSubtitle: "Manage employee accounts and their access rights.",
    roleSubtitle: "List of roles and number of users in each role.",
    permissionSubtitle: "Permissions granted to each role.",
    scopeSubtitle: "Data visibility limits for each role.",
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
    rolesTable: {
      name: "Role name",
      description: "Description",
      usersCount: "User count",
      status: "Status",
      action: "Action",
    },
    addRole: "Add role",
    editRole: "Edit",
    actions: {
      view: "View",
      deactivate: "Deactivate",
      activate: "Activate",
    },
    statuses: {
      active: "Active",
      inactive: "Inactive",
    },
    moduleFilter: "Module",
    scopeFilter: "Role",
    scopeTypeFilter: "Scope",
    scopeTable: {
      role: "Role",
      scope: "Scope",
      departments: "Covered departments",
      teams: "Covered teams",
      status: "Status",
      action: "Action",
    },
    permissionTable: {
      permission: "Permission",
      superadmin: "Superadmin",
      hr: "HR",
      manager: "Manager",
      employee: "Employee",
    },
    footerNote: "Accounts are created automatically from HRIS.",
    notice: (action: string, name: string) => `Action "${action}" for "${name}" is not connected to backend yet.`,
    addRoleTitle: "Add New Role",
    roleNameLabel: "Role name",
    roleNamePlaceholder: "Enter role name",
    roleDescLabel: "Description",
    roleDescPlaceholder: "Enter description",
    addRoleSuccess: "New role added successfully.",
    statusChanged: (name: string, reason?: string) =>
      `Account status for ${name} updated successfully${reason ? ` (Reason: ${reason})` : ""}.`,
    confirmDeactivateTitle: "Deactivation confirmation",
    confirmActivateTitle: "Activation confirmation",
    confirmDeactivateMessage: (name: string) => `Are you sure you want to deactivate the account ${name}?`,
    confirmActivateMessage: (name: string) => `Are you sure you want to reactivate the account ${name}?`,
  },
} as const;

const accountsData = [
  { name: "Nadia Putri", email: "nadia.putri@perusahaan.id", role: "Karyawan", department: "Operasional", status: "Aktif", lastLogin: "08 Des 2026, 08.10" },
  { name: "Andi Saputra", email: "andi.saputra@perusahaan.id", role: "Manajer", department: "Operasional", status: "Aktif", lastLogin: "08 Des 2026, 07.45" },
  { name: "Dewi Lestari", email: "dewi.lestari@perusahaan.id", role: "Karyawan", department: "Keuangan", status: "Aktif", lastLogin: "07 Des 2026, 16.20" },
  { name: "Fajar Pratama", email: "fajar.pratama@perusahaan.id", role: "Karyawan", department: "SDM", status: "Nonaktif", lastLogin: "Belum pernah" },
  { name: "Maya Sari", email: "maya.sari@perusahaan.id", role: "Karyawan", department: "Penjualan", status: "Nonaktif", lastLogin: "03 Des 2026, 10.05" },
];

const rolesData = [
  { name: "Superadmin", description: "Mengelola sistem dan seluruh hak akses.", usersCount: 2, status: "Aktif" },
  { name: "HR", description: "Mengelola data karyawan dan pelatihan.", usersCount: 6, status: "Aktif" },
  { name: "Manager", description: "Mengawasi tim dan menyetujui pengajuan.", usersCount: 12, status: "Aktif" },
  { name: "Karyawan", description: "Mengakses materi dan menjalankan tugas.", usersCount: 84, status: "Aktif" },
  { name: "Auditor", description: "Meninjau catatan aktivitas dan laporan.", usersCount: 3, status: "Aktif" },
];

const permissionsMatrix = [
  { name: "Lihat", superadmin: true, hr: true, manager: true, employee: true },
  { name: "Ubah", superadmin: true, hr: true, manager: true, employee: false },
  { name: "Hapus", superadmin: true, hr: false, manager: false, employee: false },
  { name: "Ekspor", superadmin: true, hr: true, manager: false, employee: false },
  { name: "Setujui", superadmin: true, hr: true, manager: true, employee: false },
];

const scopeData = [
  { role: "Superadmin", scope: "Global", departments: "Semua departemen", teams: "Semua tim", status: "Aktif" },
  { role: "HR", scope: "Global", departments: "Semua departemen", teams: "Semua tim", status: "Aktif" },
  { role: "Manager", scope: "Tim sendiri", departments: "Operasional", teams: "Tim Gudang", status: "Aktif" },
  { role: "Karyawan", scope: "Pribadi", departments: "—", teams: "—", status: "Aktif" },
  { role: "Auditor", scope: "Departemen", departments: "Keuangan", teams: "Semua tim di Keuangan", status: "Aktif" },
];

export default function AccountsAccessPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [activeTab, setActiveTab] = useState<"accounts" | "roles" | "permissions" | "scope">("permissions");
  const [selectedModule, setSelectedModule] = useState("");
  const [scopeRole, setScopeRole] = useState("");
  const [scopeType, setScopeType] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [accounts, setAccounts] = useState(accountsData);
  const [deactivatingAccount, setDeactivatingAccount] = useState<{ name: string; status: string } | null>(null);
  const [addRoleModalOpen, setAddRoleModalOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("warning");

  const warn = (message: string) => {
    setNoticeType("warning");
    setNotice(message);
  };
  const succeed = (message: string) => {
    setNoticeType("success");
    setNotice(message);
  };

  const filteredAccounts = accounts.filter((acc) => {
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
        <p className="text-sm leading-5 text-text-secondary">
          {activeTab === "roles"
            ? copy.roleSubtitle
            : activeTab === "permissions"
            ? copy.permissionSubtitle
            : activeTab === "scope"
            ? copy.scopeSubtitle
            : copy.accountSubtitle}
        </p>

        {/* Tabs */}
        <div className="border-b border-border-default">
          <nav aria-label="Tabs" className="flex gap-8">
            {(["accounts", "roles", "permissions", "scope"] as const).map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveTab(tab);
                    setNotice("");
                  }}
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

              <FilterTrigger
                fields={[
                  { key: "role", label: copy.roleFilter, onChange: setRoleFilter, options: ["Karyawan", "Manajer"], placeholder: copy.roleFilter, value: roleFilter },
                  { key: "status", label: copy.statusFilter, onChange: setStatusFilter, options: ["Aktif", "Nonaktif"], placeholder: copy.statusFilter, value: statusFilter },
                ]}
                onReset={() => {
                  setRoleFilter("");
                  setStatusFilter("");
                }}
              />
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
                <tbody className="divide-y border-border-default">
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
                            onClick={() => warn(copy.notice(copy.actions.view, acc.name))}
                            className="text-action-link hover:underline"
                          >
                            {copy.actions.view}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeactivatingAccount({
                                name: acc.name,
                                status: acc.status,
                              })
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

        {/* Tab 2: Peran */}
        {activeTab === "roles" && (
          <div className="space-y-4">
            <div>
              <button
                type="button"
                onClick={() => setAddRoleModalOpen(true)}
                className="rounded-sm bg-brand-navy px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-sidebar transition-colors"
              >
                {copy.addRole}
              </button>
            </div>

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[18%]" />
                  <col className="w-[42%]" />
                  <col className="w-[18%]" />
                  <col className="w-[12%]" />
                  <col className="w-[10%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.rolesTable.name}</th>
                    <th className="p-3.5">{copy.rolesTable.description}</th>
                    <th className="p-3.5">{copy.rolesTable.usersCount}</th>
                    <th className="p-3.5">{copy.rolesTable.status}</th>
                    <th className="p-3.5">{copy.rolesTable.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {rolesData.map((role) => (
                    <tr key={role.name} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 font-semibold text-text-primary">{role.name}</td>
                      <td className="p-3.5 text-text-secondary">{role.description}</td>
                      <td className="p-3.5 text-text-secondary">{role.usersCount}</td>
                      <td className="p-3.5">
                        <span className="inline-flex rounded-sm bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                          {role.status}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <button
                          type="button"
                          onClick={() => warn(copy.notice(copy.editRole, role.name))}
                          className="text-action-link hover:underline"
                        >
                          {copy.editRole}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Izin */}
        {activeTab === "permissions" && (
          <div className="space-y-4">
            <div className="relative w-full sm:w-56">
              <select
                aria-label={copy.moduleFilter}
                value={selectedModule}
                onChange={(e) => setSelectedModule(e.target.value)}
                className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
              >
                <option value="">{copy.moduleFilter}</option>
                <option value="Kursus">Kursus</option>
                <option value="SOP">SOP</option>
                <option value="Asesmen">Asesmen</option>
                <option value="Sertifikat">Sertifikat</option>
              </select>
              <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
            </div>

            <FilterTrigger
              fields={[
                { key: "module", label: copy.moduleFilter, onChange: setSelectedModule, options: ["Kursus", "SOP", "Asesmen", "Sertifikat"], placeholder: copy.moduleFilter, value: selectedModule },
              ]}
              onReset={() => setSelectedModule("")}
            />

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[800px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[20%]" />
                  <col className="w-[20%]" />
                  <col className="w-[20%]" />
                  <col className="w-[20%]" />
                  <col className="w-[20%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.permissionTable.permission}</th>
                    <th className="p-3.5 text-center">{copy.permissionTable.superadmin}</th>
                    <th className="p-3.5 text-center">{copy.permissionTable.hr}</th>
                    <th className="p-3.5 text-center">{copy.permissionTable.manager}</th>
                    <th className="p-3.5 text-center">{copy.permissionTable.employee}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {permissionsMatrix.map((perm) => (
                    <tr key={perm.name} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 font-medium text-text-primary">{perm.name}</td>
                      {(["superadmin", "hr", "manager", "employee"] as const).map((key) => (
                        <td key={key} className="p-3.5 text-center">
                          <span
                            role="checkbox"
                            aria-checked={perm[key]}
                            aria-label={`${perm.name} - ${key}`}
                            tabIndex={0}
                            className={`inline-flex size-4 items-center justify-center rounded-[3px] border ${
                              perm[key]
                                ? "border-brand-navy bg-brand-navy text-white"
                                : "border-gray-300 bg-white text-transparent"
                            }`}
                          >
                            {perm[key] && <Check aria-hidden="true" className="size-3" strokeWidth={3} />}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Cakupan Akses */}
        {activeTab === "scope" && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-56">
                <select
                  aria-label={copy.scopeFilter}
                  value={scopeRole}
                  onChange={(e) => setScopeRole(e.target.value)}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                >
                  <option value="">{copy.scopeFilter}</option>
                  <option value="Superadmin">Superadmin</option>
                  <option value="HR">HR</option>
                  <option value="Manager">Manager</option>
                  <option value="Karyawan">Karyawan</option>
                  <option value="Auditor">Auditor</option>
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
              </div>

              <div className="relative w-full sm:w-56">
                <select
                  aria-label={copy.scopeTypeFilter}
                  value={scopeType}
                  onChange={(e) => setScopeType(e.target.value)}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                >
                  <option value="">{copy.scopeTypeFilter}</option>
                  <option value="Global">Global</option>
                  <option value="Departemen">Departemen</option>
                  <option value="Tim sendiri">Tim sendiri</option>
                  <option value="Pribadi">Pribadi</option>
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
              </div>

              <FilterTrigger
                fields={[
                  { key: "scopeRole", label: copy.scopeFilter, onChange: setScopeRole, options: ["Superadmin", "HR", "Manager", "Karyawan", "Auditor"], placeholder: copy.scopeFilter, value: scopeRole },
                  { key: "scopeType", label: copy.scopeTypeFilter, onChange: setScopeType, options: ["Global", "Departemen", "Tim sendiri", "Pribadi"], placeholder: copy.scopeTypeFilter, value: scopeType },
                ]}
                onReset={() => {
                  setScopeRole("");
                  setScopeType("");
                }}
              />
            </div>

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[950px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[15%]" />
                  <col className="w-[15%]" />
                  <col className="w-[22%]" />
                  <col className="w-[24%]" />
                  <col className="w-[12%]" />
                  <col className="w-[12%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.scopeTable.role}</th>
                    <th className="p-3.5">{copy.scopeTable.scope}</th>
                    <th className="p-3.5">{copy.scopeTable.departments}</th>
                    <th className="p-3.5">{copy.scopeTable.teams}</th>
                    <th className="p-3.5">{copy.scopeTable.status}</th>
                    <th className="p-3.5">{copy.scopeTable.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {scopeData
                    .filter(
                      (s) =>
                        (!scopeRole || s.role === scopeRole) &&
                        (!scopeType || s.scope === scopeType),
                    )
                    .map((s) => (
                      <tr key={s.role} className="hover:bg-surface-selected/50">
                        <td className="p-3.5 font-semibold text-text-primary">{s.role}</td>
                        <td className="p-3.5 text-text-secondary">{s.scope}</td>
                        <td className="p-3.5 text-text-secondary">{s.departments}</td>
                        <td className="p-3.5 text-text-secondary">{s.teams}</td>
                        <td className="p-3.5">
                          <span className="inline-flex rounded-sm bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                            {s.status}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <button
                            type="button"
                            onClick={() => warn(copy.notice(copy.editRole, s.role))}
                            className="text-action-link hover:underline"
                          >
                            {copy.editRole}
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {deactivatingAccount && (
          <ConfirmModal
            danger={deactivatingAccount.status === "Aktif"}
            title={deactivatingAccount.status === "Aktif" ? copy.confirmDeactivateTitle : copy.confirmActivateTitle}
            message={
              deactivatingAccount.status === "Aktif"
                ? copy.confirmDeactivateMessage(deactivatingAccount.name)
                : copy.confirmActivateMessage(deactivatingAccount.name)
            }
            onConfirm={(reason) => {
              setAccounts(
                accounts.map((acc) =>
                  acc.name === deactivatingAccount.name
                    ? { ...acc, status: acc.status === "Aktif" ? "Nonaktif" : "Aktif" }
                    : acc
                )
              );
              succeed(copy.statusChanged(deactivatingAccount.name, reason));
              setDeactivatingAccount(null);
            }}
            onClose={() => setDeactivatingAccount(null)}
          />
        )}

        {addRoleModalOpen && (
          <ModalForm
            title={copy.addRoleTitle}
            isOpen={addRoleModalOpen}
            onClose={() => setAddRoleModalOpen(false)}
            onSubmit={() => succeed(copy.addRoleSuccess)}
          >
            <div>
              <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.roleNameLabel}</label>
              <input type="text" placeholder={copy.roleNamePlaceholder} className="h-10 w-full rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.roleDescLabel}</label>
              <input type="text" placeholder={copy.roleDescPlaceholder} className="h-10 w-full rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy" />
            </div>
          </ModalForm>
        )}

        {notice && <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />}
      </div>
    </SuperadminShell>
  );
}
