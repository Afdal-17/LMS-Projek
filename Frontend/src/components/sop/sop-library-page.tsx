"use client";

import { useState } from "react";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { ViewerSopModal } from "@/components/ui/viewer-sop-modal";
import { EmptyState } from "@/components/ui/empty-error-state";

const procedures = [
  {
    code: "SOP-HR-001",
    title: "Orientasi Karyawan Baru",
    titleEn: "New Employee Orientation",
    version: "1.2",
    effectiveId: "01 Nov 2026",
    effectiveEn: "01 Nov 2026",
    department: "hr",
    category: "orientation",
  },
  {
    code: "SOP-K3-002",
    title: "Keselamatan dan Kesehatan Kerja",
    titleEn: "Occupational Health and Safety",
    version: "2.0",
    effectiveId: "15 Okt 2026",
    effectiveEn: "15 Oct 2026",
    department: "safety",
    category: "safety",
  },
  {
    code: "SOP-OPS-003",
    title: "Penerimaan dan Penyimpanan Barang",
    titleEn: "Goods Receiving and Storage",
    version: "1.1",
    effectiveId: "01 Sep 2026",
    effectiveEn: "01 Sep 2026",
    department: "operations",
    category: "operations",
  },
  {
    code: "SOP-IT-004",
    title: "Pengelolaan Akses Sistem",
    titleEn: "System Access Management",
    version: "1.3",
    effectiveId: "20 Nov 2026",
    effectiveEn: "20 Nov 2026",
    department: "it",
    category: "informationTechnology",
  },
  {
    code: "SOP-QA-005",
    title: "Penanganan Keluhan Pelanggan",
    titleEn: "Customer Complaint Handling",
    version: "2.1",
    effectiveId: "01 Des 2026",
    effectiveEn: "01 Dec 2026",
    department: "quality",
    category: "quality",
  },
] as const;

type DepartmentFilter =
  | "all"
  | (typeof procedures)[number]["department"];
type CategoryFilter = "all" | (typeof procedures)[number]["category"];

const translations = {
  id: {
    pageTitle: "Pustaka SOP",
    subtitle: "Temukan prosedur operasional standar perusahaan.",
    department: "Departemen",
    allDepartments: "Semua departemen",
    departments: {
      hr: "SDM",
      safety: "K3",
      operations: "Operasional",
      it: "Teknologi Informasi",
      quality: "Kualitas",
    },
    category: "Kategori",
    allCategories: "Semua kategori",
    categories: {
      orientation: "Orientasi",
      safety: "Keselamatan",
      operations: "Operasional",
      informationTechnology: "Teknologi Informasi",
      quality: "Kualitas",
    },
    code: "Kode",
    title: "Judul",
    version: "Versi",
    effective: "Berlaku",
    status: "Status",
    action: "Aksi",
    active: "Aktif",
    view: "Lihat",
    shownCount: (count: number) => `Menampilkan ${count} SOP`,
    noResults: "Tidak ada SOP yang sesuai dengan filter.",
    unavailable: (title: string) =>
      `Dokumen "${title}" belum terhubung ke layanan LMS.`,
    closeNotice: "Tutup pemberitahuan",
    close: "Tutup",
  },
  en: {
    pageTitle: "SOP Library",
    subtitle: "Find the company's standard operating procedures.",
    department: "Department",
    allDepartments: "All departments",
    departments: {
      hr: "Human Resources",
      safety: "Safety",
      operations: "Operations",
      it: "Information Technology",
      quality: "Quality",
    },
    category: "Category",
    allCategories: "All categories",
    categories: {
      orientation: "Orientation",
      safety: "Safety",
      operations: "Operations",
      informationTechnology: "Information Technology",
      quality: "Quality",
    },
    code: "Code",
    title: "Title",
    version: "Version",
    effective: "Effective",
    status: "Status",
    action: "Action",
    active: "Active",
    view: "View",
    shownCount: (count: number) => `Showing ${count} SOPs`,
    noResults: "No SOPs match the selected filters.",
    unavailable: (title: string) =>
      `"${title}" is not connected to the LMS yet.`,
    closeNotice: "Close notification",
    close: "Close",
  },
} as const;

export default function SopLibraryPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const [department, setDepartment] = useState<DepartmentFilter>("all");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [viewing, setViewing] = useState<(typeof procedures)[number] | null>(null);
  const copy = translations[locale];

  const filteredProcedures = procedures.filter(
    (procedure) =>
      (department === "all" || procedure.department === department) &&
      (category === "all" || procedure.category === category),
  );

  function handleDepartmentChange(value: string) {
    switch (value) {
      case "hr":
      case "safety":
      case "operations":
      case "it":
      case "quality":
        setDepartment(value);
        break;
      default:
        setDepartment("all");
    }
  }

  function handleCategoryChange(value: string) {
    switch (value) {
      case "orientation":
      case "safety":
      case "operations":
      case "informationTechnology":
      case "quality":
        setCategory(value);
        break;
      default:
        setCategory("all");
    }
  }

  return (
    <EmployeeShell
      activePage="sop"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      <div className="mt-6 flex flex-wrap gap-3">
        <label>
          <span className="sr-only">{copy.department}</span>
          <select
            aria-label={copy.department}
            className="h-10 min-w-[284px] rounded-md border border-border-default bg-white px-3 text-sm text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
            onChange={(event) => handleDepartmentChange(event.target.value)}
            value={department}
          >
            <option value="all">{`${copy.department}: ${copy.allDepartments}`}</option>
            {Object.entries(copy.departments).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="sr-only">{copy.category}</span>
          <select
            aria-label={copy.category}
            className="h-10 min-w-[232px] rounded-md border border-border-default bg-white px-3 text-sm text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
            onChange={(event) => handleCategoryChange(event.target.value)}
            value={category}
          >
            <option value="all">{`${copy.category}: ${copy.allCategories}`}</option>
            {Object.entries(copy.categories).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <FilterTrigger
          fields={[
            {
              key: "department",
              label: copy.department,
              onChange: handleDepartmentChange,
              options: [
                { label: copy.allDepartments, value: "all" },
                ...Object.entries(copy.departments).map(([value, label]) => ({ label, value })),
              ],
              placeholder: copy.department,
              value: department,
            },
            {
              key: "category",
              label: copy.category,
              onChange: handleCategoryChange,
              options: [
                { label: copy.allCategories, value: "all" },
                ...Object.entries(copy.categories).map(([value, label]) => ({ label, value })),
              ],
              placeholder: copy.category,
              value: category,
            },
          ]}
          onReset={() => {
            setDepartment("all");
            setCategory("all");
          }}
        />
      </div>

      {filteredProcedures.length > 0 ? (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[800px] table-fixed border-collapse text-left">
            <colgroup>
              <col className="w-[14%]" />
              <col className="w-[43%]" />
              <col className="w-[8%]" />
              <col className="w-[14%]" />
              <col className="w-[11%]" />
              <col className="w-[10%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-border-default text-xs leading-[18px] text-text-secondary">
                <th className="px-3 pb-3 font-medium">{copy.code}</th>
                <th className="px-3 pb-3 font-medium">{copy.title}</th>
                <th className="px-3 pb-3 font-medium">{copy.version}</th>
                <th className="px-3 pb-3 font-medium">{copy.effective}</th>
                <th className="px-3 pb-3 font-medium">{copy.status}</th>
                <th className="px-3 pb-3 font-medium">{copy.action}</th>
              </tr>
            </thead>
            <tbody>
              {filteredProcedures.map((procedure) => {
                const title =
                  locale === "id" ? procedure.title : procedure.titleEn;
                const effective =
                  locale === "id" ? procedure.effectiveId : procedure.effectiveEn;

                return (
                  <tr
                    className="h-14 border-b border-border-default text-sm"
                    key={procedure.code}
                  >
                    <td className="px-3 text-text-primary">{procedure.code}</td>
                    <th className="px-3 text-left font-semibold text-text-primary">
                      {title}
                    </th>
                    <td className="px-3 text-text-primary">
                      {procedure.version}
                    </td>
                    <td className="px-3 text-text-primary">{effective}</td>
                    <td className="px-3">
                      <span className="inline-flex min-w-12 justify-center rounded-sm bg-[#DCFCE7] px-2 py-1 text-xs leading-[18px] text-[#15803D]">
                        {copy.active}
                      </span>
                    </td>
                    <td className="px-3">
                      <button
                        className="text-sm text-action-link hover:underline"
                        onClick={() => setViewing(procedure)}
                        type="button"
                      >
                        {copy.view}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-6">
          <EmptyState message={copy.noResults} />
        </div>
      )}

      <p aria-live="polite" className="mt-4 text-xs leading-[18px] text-text-secondary">
        {copy.shownCount(filteredProcedures.length)}
      </p>

      {viewing && (
        <ViewerSopModal
          title={locale === "id" ? viewing.title : viewing.titleEn}
          breadcrumb={[
            copy.pageTitle,
            locale === "id" ? viewing.title : viewing.titleEn,
          ]}
          code={viewing.code}
          version={viewing.version}
          effective={locale === "id" ? viewing.effectiveId : viewing.effectiveEn}
          onConfirm={() => setViewing(null)}
          onClose={() => setViewing(null)}
        />
      )}
    </EmployeeShell>
  );
}
