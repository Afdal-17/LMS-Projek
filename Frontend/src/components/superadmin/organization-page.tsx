"use client";

import { useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { FilterTrigger } from "@/components/ui/filter-trigger";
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
    },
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
    },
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
  },
} as const;

const employeesData = [
  { name: "Nadia Putri", email: "nadia.putri@perusahaan.id", department: "Operasional", role: "Staf Gudang", manager: "Rina Wulandari", status: "Aktif" },
  { name: "Andi Saputra", email: "andi.saputra@perusahaan.id", department: "Operasional", role: "Supervisor Gudang", manager: "Rina Wulandari", status: "Aktif" },
  { name: "Dewi Lestari", email: "dewi.lestari@perusahaan.id", department: "Keuangan", role: "Staf Akuntansi", manager: "Budi Santoso", status: "Aktif" },
  { name: "Fajar Pratama", email: "fajar.pratama@perusahaan.id", department: "SDM", role: "Staf SDM", manager: "Sari Puspita", status: "Menunggu" },
  { name: "Maya Sari", email: "maya.sari@perusahaan.id", department: "Penjualan", role: "Staf Penjualan", manager: "Dimas Nugraha", status: "Nonaktif" },
];

const departmentsData = [
  { name: "Operasional", head: "Rudi Hartono", employees: 48, status: "Aktif" },
  { name: "Layanan Pelanggan", head: "Dewi Anggraini", employees: 26, status: "Aktif" },
  { name: "Teknologi Informasi", head: "Arif Prasetyo", employees: 18, status: "Aktif" },
  { name: "Sumber Daya Manusia", head: "Maya Putri", employees: 12, status: "Aktif" },
  { name: "Administrasi Umum", head: "Sari Wulandari", employees: 16, status: "Aktif" },
];

const rolesData = [
  { name: "Staf Gudang", level: "Staff Level 1", department: "Operasional", employees: 24 },
  { name: "Supervisor Gudang", level: "Supervisor Level 2", department: "Operasional", employees: 6 },
  { name: "Staf Akuntansi", level: "Staff Level 2", department: "Keuangan", employees: 8 },
  { name: "Staf SDM", level: "Staff Level 1", department: "SDM", employees: 4 },
  { name: "Staf Penjualan", level: "Staff Level 1", department: "Penjualan", employees: 15 },
];

export default function OrganizationPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [activeTab, setActiveTab] = useState<"employees" | "departments" | "roles" | "structure">("roles");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("");
  const [notice, setNotice] = useState("");

  const filteredEmployees = employeesData.filter((emp) => {
    const matchesSearch = emp.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = selectedDept ? emp.department === selectedDept : true;
    return matchesSearch && matchesDept;
  });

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
                  <option value="Operasional">Operasional</option>
                  <option value="Keuangan">Keuangan</option>
                  <option value="SDM">SDM</option>
                  <option value="Penjualan">Penjualan</option>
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
                  { key: "department", label: copy.departmentFilter, onChange: setSelectedDept, options: ["Operasional", "Keuangan", "SDM", "Penjualan"], placeholder: copy.departmentFilter, value: selectedDept },
                ]}
                onReset={() => setSelectedDept("")}
              />
            </div>

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[950px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[16%]" />
                  <col className="w-[26%]" />
                  <col className="w-[16%]" />
                  <col className="w-[16%]" />
                  <col className="w-[16%]" />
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
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {filteredEmployees.map((emp) => {
                    const isAktif = emp.status === "Aktif";
                    const isMenunggu = emp.status === "Menunggu";
                    return (
                      <tr key={emp.email} className="hover:bg-surface-selected/50">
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
                onClick={() => setNotice(copy.notice(copy.addDepartment))}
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
                  {departmentsData.map((dept) => (
                    <tr key={dept.name} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 font-medium">{dept.name}</td>
                      <td className="p-3.5 text-text-secondary">{dept.head}</td>
                      <td className="p-3.5 text-text-secondary">{dept.employees}</td>
                      <td className="p-3.5">
                        <span
                          className={`inline-flex rounded-sm px-2 py-0.5 text-xs font-medium ${
                            dept.status === "Aktif" ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {dept.status === "Aktif" ? copy.statuses.active : copy.statuses.inactive}
                        </span>
                      </td>
                      <td className="p-3.5 whitespace-nowrap text-right">
                        <button
                          type="button"
                          onClick={() => setNotice(copy.notice(copy.edit))}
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
                onClick={() => setNotice(copy.notice(copy.addRole))}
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
                  {rolesData.map((role) => (
                    <tr key={role.name} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 font-medium">{role.name}</td>
                      <td className="p-3.5 text-text-secondary">{role.level}</td>
                      <td className="p-3.5 text-text-secondary">{role.department}</td>
                      <td className="p-3.5 text-text-secondary">{role.employees}</td>
                      <td className="p-3.5 whitespace-nowrap text-right">
                        <button
                          type="button"
                          onClick={() => setNotice(copy.notice(copy.edit))}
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
                {departmentsData.map((d) => (
                  <div key={d.name} className="rounded-sm border border-border-default bg-[#F9FAFB] p-3 text-xs font-medium">
                    {d.name}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {notice && <Toast message={notice} type="warning" onClose={() => setNotice("")} />}
      </div>
    </SuperadminShell>
  );
}
