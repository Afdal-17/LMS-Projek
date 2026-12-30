"use client";

import { useEffect, useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { organizationService } from "@/lib/organizationService";
import { getApiErrorMessage } from "@/lib/api";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { ModalForm } from "@/components/ui/modal-form";
import { ChevronDown, Search } from "lucide-react";
import { Toast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-error-state";

const translations = {
  id: {
    pageTitle: "Organisasi",
    subtitle: "Kelola karyawan, departemen, jabatan, dan struktur organisasi.",
    departmentSubtitle: "Daftar departemen dan kepala departemen.",
    tabs: {
      employees: "Karyawan",
      departments: "Departemen",
      roles: "Jabatan",
      structure: "Struktur Organisasi",
    },
    departmentFilter: "Departemen",
    searchPlaceholder: "Cari nama",
    addDepartment: "Tambah departemen",
    employeeTable: {
      name: "Nama",
      email: "Email",
      department: "Departemen",
      role: "Jabatan",
      manager: "Atasan",
      status: "Status",
      action: "Aksi",
    },
    managerAction: "Atasan",
    managerModalTitle: "Atur Atasan",
    managerField: "Atasan",
    managerPlaceholder: "Pilih atasan",
    managerNoManager: "Tanpa atasan",
    managerModalHint:
      "Atasan menentukan cakupan tim untuk laporan, sertifikat, penugasan, dan kepatuhan SOP.",
    managerSaveSuccess: "Atasan berhasil diperbarui.",
    managerSaveFailed: "Gagal memperbarui atasan.",
    statuses: {
      active: "Aktif",
      pending: "Menunggu",
      inactive: "Nonaktif",
    },
    departmentTable: {
      name: "Nama departemen",
      head: "Kepala",
      employees: "Jumlah karyawan",
      status: "Status",
      action: "Aksi",
    },
    roleSubtitle: "Kelola daftar jabatan dan level organisasi.",
    addRole: "Tambah jabatan",
    roleTable: {
      name: "Nama Jabatan",
      level: "Level",
      department: "Departemen",
      employees: "Jumlah Karyawan",
      action: "Aksi",
    },
    edit: "Ubah",
    close: "Tutup",
    notice: (action: string) => `Aksi "${action}" belum terhubung ke backend.`,
    terminated: "Berakhir",
    addDepartmentTitle: "Tambah Departemen",
    editDepartmentTitle: "Ubah Departemen",
    addPositionTitle: "Tambah Jabatan",
    editPositionTitle: "Ubah Jabatan",
    fieldName: "Nama",
    fieldCode: "Kode",
    fieldHrisId: "ID HRIS Eksternal",
    fieldLevel: "Level",
    fieldDepartment: "Departemen",
    saveSuccess: "Data berhasil disimpan.",
    saveFailed: "Gagal menyimpan data.",
    loadFailed: "Gagal memuat data dari server.",
  },
  en: {
    pageTitle: "Organization",
    subtitle: "Manage employees, departments, job roles, and organizational structure.",
    departmentSubtitle: "List of departments and their heads.",
    tabs: {
      employees: "Employees",
      departments: "Departments",
      roles: "Job Roles",
      structure: "Organizational Structure",
    },
    departmentFilter: "Department",
    searchPlaceholder: "Search name",
    addDepartment: "Add department",
    employeeTable: {
      name: "Name",
      email: "Email",
      department: "Department",
      role: "Job Title",
      manager: "Manager",
      status: "Status",
      action: "Action",
    },
    managerAction: "Manager",
    managerModalTitle: "Set Manager",
    managerField: "Manager",
    managerPlaceholder: "Select manager",
    managerNoManager: "No manager",
    managerModalHint:
      "The manager determines team scope for reports, certificates, assignments, and SOP compliance.",
    managerSaveSuccess: "Manager updated successfully.",
    managerSaveFailed: "Failed to update manager.",
    statuses: {
      active: "Active",
      pending: "Pending",
      inactive: "Inactive",
    },
    departmentTable: {
      name: "Department name",
      head: "Head",
      employees: "Employee count",
      status: "Status",
      action: "Action",
    },
    roleSubtitle: "Manage job roles and organizational levels.",
    addRole: "Add role",
    roleTable: {
      name: "Role Name",
      level: "Level",
      department: "Department",
      employees: "Employee Count",
      action: "Action",
    },
    edit: "Edit",
    close: "Close",
    notice: (action: string) => `Action "${action}" is not connected to backend yet.`,
    terminated: "Terminated",
    addDepartmentTitle: "Add Department",
    editDepartmentTitle: "Edit Department",
    addPositionTitle: "Add Position",
    editPositionTitle: "Edit Position",
    fieldName: "Name",
    fieldCode: "Code",
    fieldHrisId: "External HRIS ID",
    fieldLevel: "Level",
    fieldDepartment: "Department",
    saveSuccess: "Data saved successfully.",
    saveFailed: "Failed to save data.",
    loadFailed: "Failed to load data from the server.",
  },
} as const;

type EmpRow = {
  id: string;
  name: string;
  email: string;
  department: string;
  role: string;
  manager: string;
  managerId: string;
  status: string;
};

type DeptRow = {
  id: string;
  name: string;
  code: string;
  hrisId: string;
  employees: number;
  active: boolean;
};

type PosRow = {
  id: string;
  name: string;
  code: string;
  hrisId: string;
  level: string;
  departmentId: string;
  departmentName: string;
  employees: number;
};

type OrgModal =
  | { kind: "department"; id?: string; name: string; code: string; hrisId: string }
  | { kind: "position"; id?: string; name: string; code: string; hrisId: string; level: string; departmentId: string };

export default function OrganizationPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [activeTab, setActiveTab] = useState<"employees" | "departments" | "roles" | "structure">("employees");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("warning");
  const [employees, setEmployees] = useState<EmpRow[]>([]);
  const [departments, setDepartments] = useState<DeptRow[]>([]);
  const [positions, setPositions] = useState<PosRow[]>([]);
  const [orgModal, setOrgModal] = useState<OrgModal | null>(null);
  const [managerModal, setManagerModal] = useState<{ id: string; name: string; managerId: string } | null>(null);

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
      const [empRes, deptRes, posRes] = await Promise.all([
        organizationService.getEmployees({ per_page: 100 }),
        organizationService.getDepartments(),
        organizationService.getPositions(),
      ]);

      const statusLabels: Record<string, string> = {
        active: copy.statuses.active,
        inactive: copy.statuses.inactive,
        terminated: copy.terminated,
      };

      setEmployees(
        (empRes.data ?? []).map((e: any) => ({
          id: e.id,
          name: e.full_name,
          email: e.work_email,
          department: e.department?.name ?? "—",
          role: e.position?.name ?? "—",
          manager: e.managed_by?.[0]?.full_name ?? e.managedBy?.[0]?.full_name ?? "—",
          managerId: e.managed_by?.[0]?.id ?? e.managedBy?.[0]?.id ?? "",
          status: statusLabels[e.employment_status] ?? e.employment_status,
        }))
      );

      setDepartments(
        (deptRes.data ?? []).map((d: any) => ({
          id: d.id,
          name: d.name,
          code: d.code ?? "",
          hrisId: d.external_hris_id ?? "",
          employees: d.employees_count ?? 0,
          active: !!d.is_active,
        }))
      );

      setPositions(
        (posRes.data ?? []).map((p: any) => ({
          id: p.id,
          name: p.name,
          code: p.code ?? "",
          hrisId: p.external_hris_id ?? "",
          level: p.level ?? "—",
          departmentId: p.department_id ?? "",
          departmentName: p.department?.name ?? "—",
          employees: p.employees_count ?? 0,
        }))
      );
    } catch {
      warn(copy.loadFailed);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch = (emp.name ?? "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = selectedDept ? emp.department === selectedDept : true;
    return matchesSearch && matchesDept;
  });

  const saveOrg = async () => {
    if (!orgModal) return;
    try {
      if (orgModal.kind === "department") {
        const payload = {
          name: orgModal.name,
          code: orgModal.code || undefined,
          external_hris_id: orgModal.hrisId,
        };
        if (orgModal.id) {
          await organizationService.updateDepartment(orgModal.id, payload);
        } else {
          await organizationService.createDepartment(payload);
        }
      } else {
        const payload = {
          name: orgModal.name,
          code: orgModal.code || undefined,
          external_hris_id: orgModal.hrisId,
          level: orgModal.level || undefined,
          department_id: orgModal.departmentId || undefined,
        };
        if (orgModal.id) {
          await organizationService.updatePosition(orgModal.id, payload);
        } else {
          await organizationService.createPosition(payload);
        }
      }
      succeed(copy.saveSuccess);
      setOrgModal(null);
      loadAll();
    } catch (err: unknown) {
      warn(getApiErrorMessage(err, copy.saveFailed));
    }
  };

  const saveManager = async () => {
    if (!managerModal) return;
    try {
      await organizationService.setEmployeeManager(managerModal.id, managerModal.managerId || null);
      succeed(copy.managerSaveSuccess);
      setManagerModal(null);
      loadAll();
    } catch (err: unknown) {
      warn(getApiErrorMessage(err, copy.managerSaveFailed));
    }
  };

  return (
    <SuperadminShell
      activePage="organization"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <div className="space-y-6">
        <p className="text-sm leading-5 text-text-secondary">
          {activeTab === "departments"
            ? copy.departmentSubtitle
            : activeTab === "roles"
            ? copy.roleSubtitle
            : copy.subtitle}
        </p>

        {/* Tabs */}
        <div className="border-b border-border-default">
          <nav aria-label="Tabs" className="flex gap-8">
            {(["employees", "departments", "roles", "structure"] as const).map((tab) => {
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

        {/* Tab 1: Karyawan */}
        {activeTab === "employees" && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-64">
                <select
                  aria-label={copy.departmentFilter}
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                >
                  <option value="">{copy.departmentFilter}</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.name}>
                      {dept.name}
                    </option>
                  ))}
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
                  { key: "department", label: copy.departmentFilter, onChange: setSelectedDept, options: departments.map((d) => d.name), placeholder: copy.departmentFilter, value: selectedDept },
                ]}
                onReset={() => setSelectedDept("")}
              />
            </div>

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[1050px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[15%]" />
                  <col className="w-[23%]" />
                  <col className="w-[14%]" />
                  <col className="w-[14%]" />
                  <col className="w-[14%]" />
                  <col className="w-[10%]" />
                  <col className="w-[10%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.employeeTable.name}</th>
                    <th className="p-3.5">{copy.employeeTable.email}</th>
                    <th className="p-3.5">{copy.employeeTable.department}</th>
                    <th className="p-3.5">{copy.employeeTable.role}</th>
                    <th className="p-3.5">{copy.employeeTable.manager}</th>
                    <th className="p-3.5">{copy.employeeTable.status}</th>
                    <th className="p-3.5 text-right">{copy.employeeTable.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {filteredEmployees.map((emp) => {
                    const isAktif = emp.status === copy.statuses.active;
                    const isMenunggu = emp.status === copy.statuses.pending;
                    return (
                      <tr key={emp.id} className="hover:bg-surface-selected/50">
                        <td className="p-3.5 font-medium">{emp.name}</td>
                        <td className="p-3.5 text-text-secondary truncate">{emp.email}</td>
                        <td className="p-3.5 text-text-secondary">{emp.department}</td>
                        <td className="p-3.5 text-text-secondary">{emp.role}</td>
                        <td className="p-3.5 text-text-secondary">{emp.manager}</td>
                        <td className="p-3.5">
                          <span
                            className={`inline-flex rounded-sm px-2 py-0.5 text-xs font-medium ${
                              isAktif
                                ? "bg-emerald-50 text-emerald-700"
                                : isMenunggu
                                ? "bg-amber-50 text-amber-700"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {emp.status}
                          </span>
                        </td>
                        <td className="p-3.5 whitespace-nowrap text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setManagerModal({ id: emp.id, name: emp.name, managerId: emp.managerId })
                            }
                            className="text-action-link hover:underline"
                          >
                            {copy.managerAction}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Departemen */}
        {activeTab === "departments" && (
          <div className="space-y-4">
            <div>
              <button
                type="button"
                onClick={() => setOrgModal({ kind: "department", name: "", code: "", hrisId: "" })}
                className="h-10 rounded-sm bg-brand-navy px-4 text-sm font-medium text-white transition-colors hover:bg-brand-sidebar focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
              >
                {copy.addDepartment}
              </button>
            </div>

            <div className="overflow-x-auto rounded-sm border border-border-default">
              <table className="w-full min-w-[700px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[30%]" />
                  <col className="w-[27%]" />
                  <col className="w-[17%]" />
                  <col className="w-[15%]" />
                  <col className="w-[11%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.departmentTable.name}</th>
                    <th className="p-3.5">{copy.departmentTable.head}</th>
                    <th className="p-3.5">{copy.departmentTable.employees}</th>
                    <th className="p-3.5">{copy.departmentTable.status}</th>
                    <th className="p-3.5 text-right">{copy.departmentTable.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {departments.map((dept) => (
                    <tr key={dept.id} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 font-medium">{dept.name}</td>
                      <td className="p-3.5 text-text-secondary">—</td>
                      <td className="p-3.5 text-text-secondary">{dept.employees}</td>
                      <td className="p-3.5">
                        <span
                          className={`inline-flex rounded-sm px-2 py-0.5 text-xs font-medium ${
                            dept.active ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {dept.active ? copy.statuses.active : copy.statuses.inactive}
                        </span>
                      </td>
                      <td className="p-3.5 whitespace-nowrap text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setOrgModal({
                              kind: "department",
                              id: dept.id,
                              name: dept.name,
                              code: dept.code,
                              hrisId: dept.hrisId,
                            })
                          }
                          className="text-action-link hover:underline"
                        >
                          {copy.edit}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Jabatan */}
        {activeTab === "roles" && (
          <div className="space-y-4">
            <div>
              <button
                type="button"
                onClick={() =>
                  setOrgModal({ kind: "position", name: "", code: "", hrisId: "", level: "", departmentId: "" })
                }
                className="h-10 rounded-sm bg-brand-navy px-4 text-sm font-medium text-white transition-colors hover:bg-brand-sidebar focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
              >
                {copy.addRole}
              </button>
            </div>

            <div className="overflow-x-auto rounded-sm border border-border-default">
              <table className="w-full min-w-[700px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[30%]" />
                  <col className="w-[25%]" />
                  <col className="w-[20%]" />
                  <col className="w-[14%]" />
                  <col className="w-[11%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.roleTable.name}</th>
                    <th className="p-3.5">{copy.roleTable.level}</th>
                    <th className="p-3.5">{copy.roleTable.department}</th>
                    <th className="p-3.5">{copy.roleTable.employees}</th>
                    <th className="p-3.5 text-right">{copy.roleTable.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {positions.map((role) => (
                    <tr key={role.id} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 font-medium">{role.name}</td>
                      <td className="p-3.5 text-text-secondary">{role.level}</td>
                      <td className="p-3.5 text-text-secondary">{role.departmentName}</td>
                      <td className="p-3.5 text-text-secondary">{role.employees}</td>
                      <td className="p-3.5 whitespace-nowrap text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setOrgModal({
                              kind: "position",
                              id: role.id,
                              name: role.name,
                              code: role.code,
                              hrisId: role.hrisId,
                              level: role.level === "—" ? "" : role.level,
                              departmentId: role.departmentId,
                            })
                          }
                          className="text-action-link hover:underline"
                        >
                          {copy.edit}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Struktur Organisasi */}
        {activeTab === "structure" && (
          <div className="border border-border-default p-8 text-center">
            <h3 className="text-base font-semibold">Struktur Hierarki Organisasi Korporat</h3>
            <p className="mt-2 text-sm text-text-secondary">Bagan struktur dan garis koordinasi departemen.</p>
            <div className="mt-6 inline-flex flex-col items-center gap-4">
              <div className="rounded-sm border border-brand-navy bg-brand-navy px-6 py-3 text-sm font-medium text-white">
                Direktur Utama
              </div>
              <div className="h-6 w-px bg-border-default" />
              <div className="grid grid-cols-5 gap-3">
                {departments.map((d) => (
                  <div key={d.id} className="rounded-sm border border-border-default bg-[#F9FAFB] p-3 text-xs font-medium">
                    {d.name}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {managerModal && (
          <ModalForm
            title={`${copy.managerModalTitle} — ${managerModal.name}`}
            isOpen={!!managerModal}
            onClose={() => setManagerModal(null)}
            onSubmit={saveManager}
          >
            <div>
              <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.managerField}</label>
              <select
                value={managerModal.managerId}
                onChange={(e) => setManagerModal({ ...managerModal, managerId: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-secondary outline-none focus:border-brand-navy"
              >
                <option value="">{copy.managerNoManager}</option>
                {employees
                  .filter((emp) => emp.id !== managerModal.id)
                  .map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name}
                    </option>
                  ))}
              </select>
            </div>
            <p className="text-xs leading-5 text-text-secondary">{copy.managerModalHint}</p>
          </ModalForm>
        )}

        {orgModal && (
          <ModalForm
            title={
              orgModal.kind === "department"
                ? orgModal.id
                  ? copy.editDepartmentTitle
                  : copy.addDepartmentTitle
                : orgModal.id
                ? copy.editPositionTitle
                : copy.addPositionTitle
            }
            isOpen={!!orgModal}
            onClose={() => setOrgModal(null)}
            onSubmit={saveOrg}
          >
            <div>
              <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.fieldName}</label>
              <input
                type="text"
                value={orgModal.name}
                onChange={(e) => setOrgModal({ ...orgModal, name: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.fieldCode}</label>
              <input
                type="text"
                value={orgModal.code}
                onChange={(e) => setOrgModal({ ...orgModal, code: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy"
              />
            </div>
            {orgModal.kind === "position" && (
              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.fieldLevel}</label>
                <input
                  type="text"
                  value={orgModal.level}
                  onChange={(e) => setOrgModal({ ...orgModal, level: e.target.value })}
                  className="h-10 w-full rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy"
                />
              </div>
            )}
            {orgModal.kind === "position" && (
              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.fieldDepartment}</label>
                <select
                  value={orgModal.departmentId}
                  onChange={(e) => setOrgModal({ ...orgModal, departmentId: e.target.value })}
                  className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-secondary outline-none focus:border-brand-navy"
                >
                  <option value="">—</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.fieldHrisId}</label>
              <input
                type="text"
                value={orgModal.hrisId}
                onChange={(e) => setOrgModal({ ...orgModal, hrisId: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy"
              />
            </div>
          </ModalForm>
        )}

        {notice && <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />}
      </div>
    </SuperadminShell>
  );
}
