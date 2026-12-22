"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { HrShell } from "./hr-shell";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { DrawerDetail } from "@/components/ui/drawer-detail";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { useEmployeeLocale } from "@/lib/employee-locale";

const translations = {
  id: {
    pageTitle: "Karyawan",
    subtitle: "Data karyawan hasil sinkronisasi HRIS.",
    departmentFilter: "Departemen",
    jobFilter: "Jabatan",
    searchPlaceholder: "Cari Nama",
    table: {
      name: "Nama",
      email: "Email",
      department: "Departemen",
      job: "Jabatan",
      manager: "Atasan",
      status: "Status",
      action: "Aksi",
    },
    view: "Lihat",
    statuses: {
      active: "Aktif",
      pending: "Belum aktif",
      inactive: "Nonaktif",
    },
    notice: (name: string) => `Detail karyawan "${name}" belum terhubung ke backend.`,
    close: "Tutup",
  },
  en: {
    pageTitle: "Employees",
    subtitle: "Employee data synchronized from the HRIS.",
    departmentFilter: "Department",
    jobFilter: "Job title",
    searchPlaceholder: "Search name",
    table: {
      name: "Name",
      email: "Email",
      department: "Department",
      job: "Job title",
      manager: "Manager",
      status: "Status",
      action: "Action",
    },
    view: "View",
    statuses: {
      active: "Active",
      pending: "Not active yet",
      inactive: "Inactive",
    },
    notice: (name: string) => `Employee detail "${name}" is not connected to backend yet.`,
    close: "Close",
  },
} as const;

const employees = [
  {
    name: "Ayu Pratiwi",
    email: "ayu.pratiwi@contoh.id",
    department: "Operasional",
    job: "Staf Operasional",
    manager: "Rina Wibowo",
    status: "active",
  },
  {
    name: "Bagas Ramadhan",
    email: "bagas.ramadhan@contoh.id",
    department: "Keuangan",
    job: "Analis Keuangan",
    manager: "Dewi Lestari",
    status: "active",
  },
  {
    name: "Citra Maharani",
    email: "citra.maharani@contoh.id",
    department: "SDM",
    job: "Staf SDM",
    manager: "Rina Wibowo",
    status: "pending",
  },
  {
    name: "Dimas Saputra",
    email: "dimas.saputra@contoh.id",
    department: "Teknologi",
    job: "Analis Sistem",
    manager: "Fajar Nugroho",
    status: "active",
  },
  {
    name: "Nabila Putri",
    email: "nabila.putri@contoh.id",
    department: "Layanan",
    job: "Staf Layanan",
    manager: "Maya Sari",
    status: "inactive",
  },
] as const;

const departmentOptions = [...new Set(employees.map((employee) => employee.department))];
const jobOptions = [...new Set(employees.map((employee) => employee.job))];

const statusStyles: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700",
  pending: "bg-amber-50 text-amber-700",
  inactive: "bg-red-50 text-red-700",
};

export default function HrEmployeesPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [jobFilter, setJobFilter] = useState("");
  const [search, setSearch] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState<{ name: string; email: string; department: string; job: string; manager: string; status: string } | null>(null);
  const [notice, setNotice] = useState("");

  const rows = employees.filter(
    (employee) =>
      (!departmentFilter || employee.department === departmentFilter) &&
      (!jobFilter || employee.job === jobFilter) &&
      (!search || employee.name.toLowerCase().includes(search.toLowerCase())),
  );

  return (
    <HrShell
      activePage="employees"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <div className="space-y-6">
        <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

        {/* Filter: Departemen, Jabatan, cari nama (tanpa label, sesuai desain) */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative w-full sm:w-56">
            <select
              aria-label={copy.departmentFilter}
              className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
              onChange={(event) => setDepartmentFilter(event.target.value)}
              value={departmentFilter}
            >
              <option value="">{copy.departmentFilter}</option>
              {departmentOptions.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary"
            />
          </div>

          <div className="relative w-full sm:w-56">
            <select
              aria-label={copy.jobFilter}
              className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
              onChange={(event) => setJobFilter(event.target.value)}
              value={jobFilter}
            >
              <option value="">{copy.jobFilter}</option>
              {jobOptions.map((job) => (
                <option key={job} value={job}>
                  {job}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary"
            />
          </div>

          <input
            aria-label={copy.searchPlaceholder}
            className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-primary outline-none focus:border-brand-navy sm:w-72"
            onChange={(event) => setSearch(event.target.value)}
            placeholder={copy.searchPlaceholder}
            type="text"
            value={search}
          />

          <FilterTrigger
            fields={[
              { key: "department", label: copy.departmentFilter, onChange: setDepartmentFilter, options: departmentOptions, placeholder: copy.departmentFilter, value: departmentFilter },
              { key: "job", label: copy.jobFilter, onChange: setJobFilter, options: jobOptions, placeholder: copy.jobFilter, value: jobFilter },
            ]}
            onReset={() => {
              setDepartmentFilter("");
              setJobFilter("");
            }}
          />
        </div>

        {/* Tabel karyawan */}
        {rows.length === 0 ? (
          <EmptyState />
        ) : (
        <div className="overflow-x-auto border-y border-border-default">
          <table className="w-full min-w-[1000px] table-fixed border-collapse text-left text-sm">
            <colgroup>
              <col className="w-[15%]" />
              <col className="w-[20%]" />
              <col className="w-[13%]" />
              <col className="w-[15%]" />
              <col className="w-[12%]" />
              <col className="w-[11%]" />
              <col className="w-[14%]" />
            </colgroup>
            <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-primary">
              <tr>
                <th className="p-3.5">{copy.table.name}</th>
                <th className="p-3.5">{copy.table.email}</th>
                <th className="p-3.5">{copy.table.department}</th>
                <th className="p-3.5">{copy.table.job}</th>
                <th className="p-3.5">{copy.table.manager}</th>
                <th className="p-3.5">{copy.table.status}</th>
                <th className="p-3.5">{copy.table.action}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {rows.map((employee, index) => (
                <tr
                  className={`hover:bg-surface-selected/50 ${index % 2 === 1 ? "bg-[#F9FAFB]" : ""}`}
                  key={employee.email}
                >
                  <td className="truncate p-3.5 font-medium text-text-primary">{employee.name}</td>
                  <td className="truncate p-3.5 text-text-secondary">{employee.email}</td>
                  <td className="truncate p-3.5 text-text-secondary">{employee.department}</td>
                  <td className="truncate p-3.5 text-text-secondary">{employee.job}</td>
                  <td className="truncate p-3.5 text-text-secondary">{employee.manager}</td>
                  <td className="p-3.5">
                    <span
                      className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${statusStyles[employee.status]}`}
                    >
                      {copy.statuses[employee.status as keyof typeof copy.statuses]}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <button
                      className="text-[#2563EB] hover:opacity-80"
                      onClick={() => setSelectedEmployee(employee)}
                      type="button"
                    >
                      {copy.view}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}

        {selectedEmployee && (
          <DrawerDetail
            title={locale === "id" ? "Detail karyawan" : "Employee detail"}
            isOpen={!!selectedEmployee}
            onClose={() => setSelectedEmployee(null)}
            fields={[
              { label: copy.table.name, value: selectedEmployee.name },
              { label: copy.table.email, value: selectedEmployee.email },
              { label: copy.table.department, value: selectedEmployee.department },
              { label: copy.table.job, value: selectedEmployee.job },
              { label: copy.table.manager, value: selectedEmployee.manager },
              { label: copy.table.status, value: copy.statuses[selectedEmployee.status as keyof typeof copy.statuses] },
            ]}
            onAction={() => setNotice(copy.notice(selectedEmployee.name))}
          />
        )}

        {notice && <Toast message={notice} type="warning" onClose={() => setNotice("")} />}
      </div>
    </HrShell>
  );
}
