"use client";

import { useEffect, useMemo, useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { systemService } from "@/lib/systemService";
import { getApiErrorMessage } from "@/lib/api";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { ModalForm } from "@/components/ui/modal-form";
import { Toast } from "@/components/ui/toast";
import { ErrorState } from "@/components/ui/empty-error-state";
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
    neverLogin: "Belum pernah",
    loadFailed: "Gagal memuat data dari server.",
    saveFailed: "Gagal menyimpan perubahan.",
    roleUpdated: "Peran berhasil diperbarui.",
    editRoleTitle: "Ubah Peran",
    editUserRole: "Ubah Peran",
    editUserRoleTitle: (name: string) => `Ubah Peran: ${name}`,
    userRoleUpdated: (name: string) => `Peran untuk ${name} berhasil diperbarui.`,
    selectAtLeastOneRole: "Pilih satu peran.",
    scopeTypes: {
      global: "Global",
      department: "Departemen",
      team: "Tim sendiri",
      personal: "Pribadi",
    },
    allDepartments: "Semua departemen",
    allTeams: "Semua tim",
    ownTeam: "Tim sendiri",
    accountDetail: (name: string, email: string, role: string, dept: string, last: string) =>
      `${name} — ${email} • Peran: ${role} • Departemen: ${dept} • Login terakhir: ${last}`,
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
    neverLogin: "Never",
    loadFailed: "Failed to load data from the server.",
    saveFailed: "Failed to save changes.",
    roleUpdated: "Role updated successfully.",
    editRoleTitle: "Edit Role",
    editUserRole: "Edit Role",
    editUserRoleTitle: (name: string) => `Edit Role: ${name}`,
    userRoleUpdated: (name: string) => `Role for ${name} updated successfully.`,
    selectAtLeastOneRole: "Select one role.",
    scopeTypes: {
      global: "Global",
      department: "Department",
      team: "Own team",
      personal: "Personal",
    },
    allDepartments: "All departments",
    allTeams: "All teams",
    ownTeam: "Own team",
    accountDetail: (name: string, email: string, role: string, dept: string, last: string) =>
      `${name} — ${email} • Role: ${role} • Department: ${dept} • Last login: ${last}`,
  },
} as const;

type RawAccount = {
  id: string;
  email: string;
  isActive: boolean;
  lastLoginAt: string | null;
  name: string;
  role: string;
  roleCodes: string[];
  department: string;
};

type RawRole = {
  id: string;
  code: string;
  name: string;
  description: string;
  defaultScope: string;
  usersCount: number;
  modules: string;
};

type PermRow = {
  id: string;
  code: string;
  name: string;
  module: string;
  superadmin: boolean;
  hr: boolean;
  manager: boolean;
  employee: boolean;
};

type RoleModalState = {
  mode: "add" | "edit";
  id?: string;
  name: string;
  description: string;
  scope: string;
};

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
  const [accounts, setAccounts] = useState<RawAccount[]>([]);
  const [roles, setRoles] = useState<RawRole[]>([]);
  const [permRows, setPermRows] = useState<PermRow[]>([]);
  const [deactivatingAccount, setDeactivatingAccount] = useState<{ id: string; name: string; active: boolean } | null>(null);
  const [roleModal, setRoleModal] = useState<RoleModalState | null>(null);
  const [userRoleModal, setUserRoleModal] = useState<{
    id: string;
    name: string;
    email: string;
    roleCode: string;
  } | null>(null);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("warning");
  const [loadError, setLoadError] = useState(false);

  const warn = (message: string) => {
    setNoticeType("warning");
    setNotice(message);
  };
  const succeed = (message: string) => {
    setNoticeType("success");
    setNotice(message);
  };

  const loadAll = async () => {
    try {
      const [usersRes, rolesRes, permsRes] = await Promise.all([
        systemService.getUsers(),
        systemService.getRoles(),
        systemService.getPermissions(),
      ]);
      setLoadError(false);

      setRoles(
        (rolesRes.data ?? []).map((r: any) => ({
          id: r.id,
          code: r.code,
          name: r.name,
          description: r.description ?? "",
          defaultScope: r.default_scope,
          usersCount: r.users_count ?? 0,
          modules: [...new Set<string>((r.permissions ?? []).map((p: any) => p.module))].join(", "),
        }))
      );

      setAccounts(
        (usersRes.data ?? []).map((u: any) => ({
          id: u.id,
          email: u.email,
          isActive: !!u.is_active,
          lastLoginAt: u.last_login_at ?? null,
          name: u.employee?.full_name ?? u.email.split("@")[0],
          role: (u.roles ?? []).map((r: any) => r.name).join(", ") || "—",
          roleCodes: (u.roles ?? []).map((r: any) => r.code).filter(Boolean),
          department: u.employee?.department?.name ?? "—",
        }))
      );

      const byRole: Record<string, Set<string>> = {};
      for (const r of rolesRes.data ?? []) {
        byRole[r.code] = new Set((r.permissions ?? []).map((p: any) => p.code));
      }
      setPermRows(
        (permsRes.data ?? []).map((p: any) => ({
          id: p.id ?? p.code,
          code: p.code,
          name: p.description || p.code,
          module: p.module,
          superadmin: byRole.superadmin?.has(p.code) ?? false,
          hr: byRole.hr?.has(p.code) ?? false,
          manager: byRole.manager?.has(p.code) ?? false,
          employee: byRole.employee?.has(p.code) ?? false,
        }))
      );
    } catch {
      // Gagal sebelum ada data sama sekali → tampilkan kartu galat + "Coba lagi".
      // Gagal saat refresh data lama → cukup toast agar konten tidak tertimpa.
      if (accounts.length === 0 && roles.length === 0) {
        setLoadError(true);
      } else {
        warn(copy.loadFailed);
      }
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const displayAccounts = useMemo(
    () =>
      accounts.map((acc) => ({
        ...acc,
        status: acc.isActive ? copy.statuses.active : copy.statuses.inactive,
        lastLogin: acc.lastLoginAt
          ? new Date(acc.lastLoginAt).toLocaleString(locale === "id" ? "id-ID" : "en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          : copy.neverLogin,
      })),
    [accounts, copy, locale]
  );

  const filteredAccounts = displayAccounts.filter((acc) => {
    const matchesSearch = (acc.name ?? "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter ? acc.role.split(", ").includes(roleFilter) : true;
    const matchesStatus = statusFilter ? acc.status === statusFilter : true;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const moduleOptions = useMemo(() => [...new Set(permRows.map((p) => p.module))].sort(), [permRows]);

  const displayScopes = useMemo(
    () =>
      roles.map((r) => ({
        id: r.id,
        role: r.name,
        scope: copy.scopeTypes[r.defaultScope as keyof typeof copy.scopeTypes] ?? r.defaultScope,
        departments: r.defaultScope === "global" ? copy.allDepartments : "—",
        teams:
          r.defaultScope === "global" ? copy.allTeams : r.defaultScope === "team" ? copy.ownTeam : "—",
        status: copy.statuses.active,
        defaultScope: r.defaultScope,
      })),
    [roles, copy]
  );

  const saveRole = async () => {
    if (!roleModal) return;
    try {
      if (roleModal.mode === "add") {
        await systemService.createRole({
          name: roleModal.name,
          description: roleModal.description || undefined,
        });
        succeed(copy.addRoleSuccess);
      } else {
        await systemService.updateRole(roleModal.id!, {
          name: roleModal.name,
          description: roleModal.description,
          default_scope: roleModal.scope,
        });
        succeed(copy.roleUpdated);
      }
      setRoleModal(null);
      loadAll();
    } catch (err: unknown) {
      warn(getApiErrorMessage(err, copy.saveFailed));
    }
  };

  const saveUserRoles = async () => {
    if (!userRoleModal) return;
    if (!userRoleModal.roleCode) {
      warn(copy.selectAtLeastOneRole);
      return;
    }
    try {
      await systemService.updateUser(userRoleModal.id, {
        role_codes: [userRoleModal.roleCode],
      });
      succeed(copy.userRoleUpdated(userRoleModal.name));
      setUserRoleModal(null);
      loadAll();
    } catch (err: unknown) {
      warn(getApiErrorMessage(err, copy.saveFailed));
    }
  };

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

        {loadError && <ErrorState message={copy.loadFailed} onRetry={loadAll} />}

        {/* Tab 1: Akun */}
        {!loadError && activeTab === "accounts" && (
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
                  {roles.map((role) => (
                    <option key={role.id} value={role.name}>
                      {role.name}
                    </option>
                  ))}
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
                  <option value={copy.statuses.active}>{copy.statuses.active}</option>
                  <option value={copy.statuses.inactive}>{copy.statuses.inactive}</option>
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
                  { key: "role", label: copy.roleFilter, onChange: setRoleFilter, options: roles.map((r) => r.name), placeholder: copy.roleFilter, value: roleFilter },
                  { key: "status", label: copy.statusFilter, onChange: setStatusFilter, options: [copy.statuses.active, copy.statuses.inactive], placeholder: copy.statusFilter, value: statusFilter },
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
                    const isAktif = acc.isActive;
                    return (
                      <tr key={acc.id} className="hover:bg-surface-selected/50">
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
                        <td className="p-3.5 space-x-3 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => succeed(copy.accountDetail(acc.name, acc.email, acc.role, acc.department, acc.lastLogin))}
                            className="text-action-link hover:underline"
                          >
                            {copy.actions.view}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setUserRoleModal({
                                id: acc.id,
                                name: acc.name,
                                email: acc.email,
                                roleCode: acc.roleCodes[0] ?? "",
                              })
                            }
                            className="text-action-link hover:underline"
                          >
                            {copy.editUserRole}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeactivatingAccount({
                                id: acc.id,
                                name: acc.name,
                                active: acc.isActive,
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
        {!loadError && activeTab === "roles" && (
          <div className="space-y-4">
            <div>
              <button
                type="button"
                onClick={() => setRoleModal({ mode: "add", name: "", description: "", scope: "personal" })}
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
                  {roles.map((role) => (
                    <tr key={role.id} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 font-semibold text-text-primary">{role.name}</td>
                      <td className="p-3.5 text-text-secondary">{role.description || role.modules || "—"}</td>
                      <td className="p-3.5 text-text-secondary">{role.usersCount}</td>
                      <td className="p-3.5">
                        <span className="inline-flex rounded-sm bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                          {copy.statuses.active}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            setRoleModal({
                              mode: "edit",
                              id: role.id,
                              name: role.name,
                              description: role.description,
                              scope: role.defaultScope,
                            })
                          }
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
        {!loadError && activeTab === "permissions" && (
          <div className="space-y-4">
            <div className="relative w-full sm:w-56">
              <select
                aria-label={copy.moduleFilter}
                value={selectedModule}
                onChange={(e) => setSelectedModule(e.target.value)}
                className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
              >
                <option value="">{copy.moduleFilter}</option>
                {moduleOptions.map((module) => (
                  <option key={module} value={module}>
                    {module}
                  </option>
                ))}
              </select>
              <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
            </div>

            <FilterTrigger
              fields={[
                { key: "module", label: copy.moduleFilter, onChange: setSelectedModule, options: moduleOptions, placeholder: copy.moduleFilter, value: selectedModule },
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
                  {permRows
                    .filter((perm) => !selectedModule || perm.module === selectedModule)
                    .map((perm) => (
                    <tr key={perm.code} className="hover:bg-surface-selected/50">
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
        {!loadError && activeTab === "scope" && (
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
                  {roles.map((role) => (
                    <option key={role.id} value={role.name}>
                      {role.name}
                    </option>
                  ))}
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
                  <option value={copy.scopeTypes.global}>{copy.scopeTypes.global}</option>
                  <option value={copy.scopeTypes.department}>{copy.scopeTypes.department}</option>
                  <option value={copy.scopeTypes.team}>{copy.scopeTypes.team}</option>
                  <option value={copy.scopeTypes.personal}>{copy.scopeTypes.personal}</option>
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
              </div>

              <FilterTrigger
                fields={[
                  { key: "scopeRole", label: copy.scopeFilter, onChange: setScopeRole, options: roles.map((r) => r.name), placeholder: copy.scopeFilter, value: scopeRole },
                  { key: "scopeType", label: copy.scopeTypeFilter, onChange: setScopeType, options: [copy.scopeTypes.global, copy.scopeTypes.department, copy.scopeTypes.team, copy.scopeTypes.personal], placeholder: copy.scopeTypeFilter, value: scopeType },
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
                  {displayScopes
                    .filter(
                      (s) =>
                        (!scopeRole || s.role === scopeRole) &&
                        (!scopeType || s.scope === scopeType),
                    )
                    .map((s) => (
                      <tr key={s.id} className="hover:bg-surface-selected/50">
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
                            onClick={() => {
                              const role = roles.find((r) => r.id === s.id);
                              if (role) {
                                setRoleModal({
                                  mode: "edit",
                                  id: role.id,
                                  name: role.name,
                                  description: role.description,
                                  scope: role.defaultScope,
                                });
                              }
                            }}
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
            danger={deactivatingAccount.active}
            title={deactivatingAccount.active ? copy.confirmDeactivateTitle : copy.confirmActivateTitle}
            message={
              deactivatingAccount.active
                ? copy.confirmDeactivateMessage(deactivatingAccount.name)
                : copy.confirmActivateMessage(deactivatingAccount.name)
            }
            onConfirm={async (reason) => {
              try {
                await systemService.toggleUserStatus(deactivatingAccount.id);
                succeed(copy.statusChanged(deactivatingAccount.name, reason));
                setDeactivatingAccount(null);
                loadAll();
              } catch (err: unknown) {
                warn(getApiErrorMessage(err, copy.saveFailed));
                setDeactivatingAccount(null);
              }
            }}
            onClose={() => setDeactivatingAccount(null)}
          />
        )}

        {roleModal && (
          <ModalForm
            title={roleModal.mode === "add" ? copy.addRoleTitle : copy.editRoleTitle}
            isOpen={!!roleModal}
            onClose={() => setRoleModal(null)}
            onSubmit={saveRole}
          >
            <div>
              <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.roleNameLabel}</label>
              <input
                type="text"
                value={roleModal.name}
                onChange={(e) => setRoleModal({ ...roleModal, name: e.target.value })}
                placeholder={copy.roleNamePlaceholder}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.roleDescLabel}</label>
              <input
                type="text"
                value={roleModal.description}
                onChange={(e) => setRoleModal({ ...roleModal, description: e.target.value })}
                placeholder={copy.roleDescPlaceholder}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy"
              />
            </div>
            {roleModal.mode === "edit" && (
              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.scopeTypeFilter}</label>
                <select
                  value={roleModal.scope}
                  onChange={(e) => setRoleModal({ ...roleModal, scope: e.target.value })}
                  className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-secondary outline-none focus:border-brand-navy"
                >
                  <option value="global">{copy.scopeTypes.global}</option>
                  <option value="department">{copy.scopeTypes.department}</option>
                  <option value="team">{copy.scopeTypes.team}</option>
                  <option value="personal">{copy.scopeTypes.personal}</option>
                </select>
              </div>
            )}
          </ModalForm>
        )}

        {userRoleModal && (
          <ModalForm
            title={copy.editUserRoleTitle(userRoleModal.name)}
            isOpen={!!userRoleModal}
            onClose={() => setUserRoleModal(null)}
            onSubmit={saveUserRoles}
          >
            <div className="space-y-3">
              <p className="text-xs text-text-secondary">{userRoleModal.email}</p>
              <div className="space-y-2 rounded-sm border border-border-default p-3">
                {roles.map((r) => {
                  const checked = userRoleModal.roleCode === r.code;
                  return (
                    <label key={r.id} className="flex cursor-pointer items-center gap-2.5 text-sm text-text-primary">
                      <input
                        type="radio"
                        name="user-role"
                        checked={checked}
                        onChange={() =>
                          setUserRoleModal((prev) =>
                            prev ? { ...prev, roleCode: r.code } : prev
                          )
                        }
                        className="size-4 border-border-default"
                      />
                      <span>
                        <span className="font-medium">{r.name}</span>{" "}
                        <span className="text-xs text-text-secondary">({r.code})</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </ModalForm>
        )}

        {notice && <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />}
      </div>
    </SuperadminShell>
  );
}
