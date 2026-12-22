"use client";

import { useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { Toast } from "@/components/ui/toast";

const translations = {
  id: {
    pageTitle: "Sertifikasi",
    subtitle: "Kelola template sertifikat, sertifikat terbit, dan perpanjangan.",
    renewalSubtitle: "Sertifikat yang perlu diperpanjang.",
    tabs: {
      template: "Template",
      issued: "Sertifikat Terbit",
      renewal: "Perpanjangan",
    },
    templateFilter: "Kategori / Tipe",
    statusFilter: "Status",
    allStatuses: "Semua status",
    searchPlaceholder: "Cari nama template",
    nameSearch: "Cari nama",
    tableTemplate: {
      templateName: "Nama Template",
      category: "Kategori",
      fields: "Jumlah Field",
      lastUpdated: "Terakhir Diubah",
      status: "Status",
      action: "Aksi",
    },
    tableIssued: {
      certificate: "Nama sertifikat",
      employee: "Karyawan",
      issuedDate: "Diterbitkan",
      expiryDate: "Berakhir",
      status: "Status",
      action: "Aksi",
    },
    tableRenewal: {
      certificate: "Nama sertifikat",
      employee: "Karyawan",
      expiryDate: "Berakhir",
      submittedDate: "Diajukan",
      status: "Status",
      action: "Aksi",
    },
    statuses: {
      active: "Aktif",
      expiring: "Segera berakhir",
      expired: "Kedaluwarsa",
      published: "Terbit",
      draft: "Draf",
      pendingApproval: "Menunggu persetujuan",
      submitted: "Diajukan",
    },
    edit: "Ubah",
    view: "Lihat",
    renew: "Perpanjang",
    approve: "Setujui",
    reject: "Tolak",
    close: "Tutup",
    notice: (action: string) => `Aksi "${action}" belum terhubung ke backend.`,
  },
  en: {
    pageTitle: "Certifications",
    subtitle: "Manage certificate templates, issued certificates, and renewals.",
    renewalSubtitle: "Certificates that need renewal.",
    tabs: {
      template: "Template",
      issued: "Issued Certificates",
      renewal: "Renewal",
    },
    templateFilter: "Category / Type",
    statusFilter: "Status",
    allStatuses: "All statuses",
    searchPlaceholder: "Search template name",
    nameSearch: "Search name",
    tableTemplate: {
      templateName: "Template Name",
      category: "Category",
      fields: "Field Count",
      lastUpdated: "Last Updated",
      status: "Status",
      action: "Action",
    },
    tableIssued: {
      certificate: "Certificate name",
      employee: "Employee",
      issuedDate: "Issued",
      expiryDate: "Expires",
      status: "Status",
      action: "Action",
    },
    tableRenewal: {
      certificate: "Certificate name",
      employee: "Employee",
      expiryDate: "Expires",
      submittedDate: "Submitted",
      status: "Status",
      action: "Action",
    },
    statuses: {
      active: "Active",
      expiring: "Expiring soon",
      expired: "Expired",
      published: "Published",
      draft: "Draft",
      pendingApproval: "Pending approval",
      submitted: "Submitted",
    },
    edit: "Edit",
    view: "View",
    renew: "Renew",
    approve: "Approve",
    reject: "Reject",
    close: "Close",
    notice: (action: string) => `Action "${action}" is not connected to backend yet.`,
  },
} as const;

const certificateTemplatesData = [
  { name: "Template Standar Keselamatan", category: "Keselamatan Kerja", fields: 6, updated: "10 Jan 2026", status: "Terbit" },
  { name: "Template Pelatihan Operasional", category: "Operasional", fields: 5, updated: "05 Des 2025", status: "Terbit" },
  { name: "Template Kepemimpinan Eksekutif", category: "Manajemen", fields: 7, updated: "20 Nov 2025", status: "Draf" },
  { name: "Template Kepatuhan SOP Umum", category: "Kepatuhan", fields: 4, updated: "15 Okt 2025", status: "Terbit" },
];

const renewalCertificatesData = [
  { certificate: "Sertifikat Keselamatan Kerja", employee: "Ayu Pratiwi", expiry: "31 Agustus 2026", submitted: "18 Agustus 2026", status: "Menunggu persetujuan" },
  { certificate: "Sertifikat Layanan Pelanggan", employee: "Citra Maharani", expiry: "2 September 2026", submitted: "18 Agustus 2026", status: "Menunggu persetujuan" },
  { certificate: "Sertifikat Perlindungan Data", employee: "Eka Ramadhani", expiry: "5 September 2026", submitted: "17 Agustus 2026", status: "Menunggu persetujuan" },
  { certificate: "Sertifikat Kepemimpinan", employee: "Fajar Hidayat", expiry: "7 September 2026", submitted: "17 Agustus 2026", status: "Menunggu persetujuan" },
  { certificate: "Sertifikat Keselamatan Kerja", employee: "Hana Lestari", expiry: "9 September 2026", submitted: "16 Agustus 2026", status: "Menunggu persetujuan" },
];

const issuedCertificatesData = [
  { certificate: "Keselamatan Kerja Dasar", employee: "Andi Pratama", issued: "15 Jan 2026", expiry: "15 Jan 2027", status: "Aktif" },
  { certificate: "Pelayanan Pelanggan", employee: "Siti Rahmawati", issued: "20 Des 2025", expiry: "20 Des 2026", status: "Segera berakhir" },
  { certificate: "Kepemimpinan Tim", employee: "Budi Santoso", issued: "10 Nov 2025", expiry: "10 Nov 2026", status: "Kedaluwarsa" },
  { certificate: "Kepatuhan SOP", employee: "Dewi Lestari", issued: "02 Agu 2026", expiry: "02 Agu 2027", status: "Aktif" },
  { certificate: "Pengelolaan Risiko", employee: "Rina Wulandari", issued: "28 Des 2025", expiry: "28 Des 2026", status: "Segera berakhir" },
];

const statusBadgeClass: Record<string, string> = {
  Aktif: "bg-emerald-50 text-emerald-700",
  "Segera berakhir": "bg-amber-50 text-amber-700",
  Kedaluwarsa: "bg-red-50 text-red-600",
};

export default function SuperadminCertificationsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [activeTab, setActiveTab] = useState<"template" | "issued" | "renewal">("renewal");
  const [statusFilter, setStatusFilter] = useState("");
  const [renewalStatusFilter, setRenewalStatusFilter] = useState("");
  const [nameQuery, setNameQuery] = useState("");
  const [templateFilter, setTemplateFilter] = useState("");
  const [templateSearch, setTemplateSearch] = useState("");
  const [notice, setNotice] = useState("");

  const filteredTemplates = certificateTemplatesData.filter(
    (item) =>
      (!templateFilter || item.category === templateFilter) &&
      (!templateSearch ||
        item.name.toLowerCase().includes(templateSearch.toLowerCase())),
  );

  const filteredIssued = issuedCertificatesData.filter(
    (item) =>
      (!statusFilter || item.status === statusFilter) &&
      (!nameQuery ||
        item.certificate.toLowerCase().includes(nameQuery.toLowerCase()) ||
        item.employee.toLowerCase().includes(nameQuery.toLowerCase())),
  );

  const filteredRenewals = renewalCertificatesData.filter(
    (item) => !renewalStatusFilter || item.status === renewalStatusFilter,
  );

  return (
    <SuperadminShell
      activePage="certifications"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <div className="space-y-6">
        <p className="text-sm leading-5 text-text-secondary">
          {activeTab === "renewal" ? copy.renewalSubtitle : copy.subtitle}
        </p>

        {/* Tabs */}
        <div className="border-b border-border-default">
          <nav aria-label="Tabs" className="flex gap-8">
            {(["template", "issued", "renewal"] as const).map((tab) => {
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

        {/* Tab 1: Template */}
        {activeTab === "template" && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <select
                aria-label={copy.templateFilter}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-secondary outline-none focus:border-brand-navy sm:w-56"
                onChange={(e) => setTemplateFilter(e.target.value)}
                value={templateFilter}
              >
                <option value="">{copy.templateFilter}</option>
                <option value="Keselamatan Kerja">Keselamatan Kerja</option>
                <option value="Operasional">Operasional</option>
                <option value="Manajemen">Manajemen</option>
                <option value="Kepatuhan">Kepatuhan</option>
              </select>

              <input
                aria-label={copy.searchPlaceholder}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-secondary outline-none focus:border-brand-navy sm:w-72"
                onChange={(e) => setTemplateSearch(e.target.value)}
                placeholder={copy.searchPlaceholder}
                type="search"
                value={templateSearch}
              />

              <FilterTrigger
                fields={[
                  { key: "template", label: copy.templateFilter, onChange: setTemplateFilter, options: ["Keselamatan Kerja", "Operasional", "Manajemen", "Kepatuhan"], placeholder: copy.templateFilter, value: templateFilter },
                ]}
                onReset={() => setTemplateFilter("")}
              />
            </div>

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[950px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[30%]" />
                  <col className="w-[20%]" />
                  <col className="w-[15%]" />
                  <col className="w-[15%]" />
                  <col className="w-[10%]" />
                  <col className="w-[10%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.tableTemplate.templateName}</th>
                    <th className="p-3.5">{copy.tableTemplate.category}</th>
                    <th className="p-3.5">{copy.tableTemplate.fields}</th>
                    <th className="p-3.5">{copy.tableTemplate.lastUpdated}</th>
                    <th className="p-3.5">{copy.tableTemplate.status}</th>
                    <th className="p-3.5">{copy.tableTemplate.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {filteredTemplates.map((item) => (
                    <tr key={item.name} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 font-medium text-text-primary">{item.name}</td>
                      <td className="p-3.5 text-text-secondary">{item.category}</td>
                      <td className="p-3.5 text-text-secondary">{item.fields}</td>
                      <td className="p-3.5 text-text-secondary">{item.updated}</td>
                      <td className="p-3.5">
                        <span
                          className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${
                            item.status === "Terbit"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {item.status === "Terbit" ? copy.statuses.published : copy.statuses.draft}
                        </span>
                      </td>
                      <td className="p-3.5 whitespace-nowrap">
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

        {/* Tab 2: Sertifikat Terbit */}
        {activeTab === "issued" && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <select
                aria-label={copy.statusFilter}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-secondary outline-none focus:border-brand-navy sm:w-56"
                onChange={(e) => setStatusFilter(e.target.value)}
                value={statusFilter}
              >
                <option value="">{copy.statusFilter}</option>
                <option value="Aktif">{copy.statuses.active}</option>
                <option value="Segera berakhir">{copy.statuses.expiring}</option>
                <option value="Kedaluwarsa">{copy.statuses.expired}</option>
              </select>

              <input
                aria-label={copy.nameSearch}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-secondary outline-none focus:border-brand-navy sm:w-72"
                onChange={(e) => setNameQuery(e.target.value)}
                placeholder={copy.nameSearch}
                type="search"
                value={nameQuery}
              />

              <FilterTrigger
                fields={[
                  { key: "status", label: copy.statusFilter, onChange: setStatusFilter, options: [{ value: "Aktif", label: copy.statuses.active }, { value: "Segera berakhir", label: copy.statuses.expiring }, { value: "Kedaluwarsa", label: copy.statuses.expired }], placeholder: copy.statusFilter, value: statusFilter },
                ]}
                onReset={() => setStatusFilter("")}
              />
            </div>

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[950px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[24%]" />
                  <col className="w-[17%]" />
                  <col className="w-[15%]" />
                  <col className="w-[15%]" />
                  <col className="w-[16%]" />
                  <col className="w-[13%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.tableIssued.certificate}</th>
                    <th className="p-3.5">{copy.tableIssued.employee}</th>
                    <th className="p-3.5">{copy.tableIssued.issuedDate}</th>
                    <th className="p-3.5">{copy.tableIssued.expiryDate}</th>
                    <th className="p-3.5">{copy.tableIssued.status}</th>
                    <th className="p-3.5">{copy.tableIssued.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {filteredIssued.map((item) => (
                    <tr key={`${item.certificate}-${item.employee}`} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 font-medium text-text-primary">{item.certificate}</td>
                      <td className="p-3.5 text-text-secondary">{item.employee}</td>
                      <td className="p-3.5 text-text-secondary">{item.issued}</td>
                      <td className="p-3.5 text-text-secondary">{item.expiry}</td>
                      <td className="p-3.5">
                        <span
                          className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${
                            statusBadgeClass[item.status] ?? "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {item.status === "Aktif"
                            ? copy.statuses.active
                            : item.status === "Segera berakhir"
                            ? copy.statuses.expiring
                            : copy.statuses.expired}
                        </span>
                      </td>
                      <td className="p-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setNotice(copy.notice(copy.view))}
                          className="text-action-link hover:underline"
                        >
                          {copy.view}
                        </button>
                        <span className="mx-2 text-text-secondary">·</span>
                        <button
                          type="button"
                          onClick={() => setNotice(copy.notice(copy.renew))}
                          className="text-action-link hover:underline"
                        >
                          {copy.renew}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Perpanjangan */}
        {activeTab === "renewal" && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-text-primary" htmlFor="renewal-status-filter">
                {copy.statusFilter}
              </label>
              <select
                aria-label={copy.statusFilter}
                className="mt-1.5 h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-secondary outline-none focus:border-brand-navy sm:w-56"
                id="renewal-status-filter"
                onChange={(e) => setRenewalStatusFilter(e.target.value)}
                value={renewalStatusFilter}
              >
                <option value="">{copy.allStatuses}</option>
                <option value="Menunggu persetujuan">{copy.statuses.pendingApproval}</option>
              </select>
            </div>

            <FilterTrigger
              fields={[
                { key: "status", label: copy.statusFilter, onChange: setRenewalStatusFilter, options: [{ value: "Menunggu persetujuan", label: copy.statuses.pendingApproval }], placeholder: copy.allStatuses, value: renewalStatusFilter },
              ]}
              onReset={() => setRenewalStatusFilter("")}
            />

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[1000px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[25%]" />
                  <col className="w-[15%]" />
                  <col className="w-[16%]" />
                  <col className="w-[16%]" />
                  <col className="w-[18%]" />
                  <col className="w-[10%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.tableRenewal.certificate}</th>
                    <th className="p-3.5">{copy.tableRenewal.employee}</th>
                    <th className="p-3.5">{copy.tableRenewal.expiryDate}</th>
                    <th className="p-3.5">{copy.tableRenewal.submittedDate}</th>
                    <th className="p-3.5">{copy.tableRenewal.status}</th>
                    <th className="p-3.5">{copy.tableRenewal.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {filteredRenewals.map((item) => (
                    <tr key={`${item.certificate}-${item.employee}`} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 font-medium text-text-primary">{item.certificate}</td>
                      <td className="p-3.5 text-text-secondary">{item.employee}</td>
                      <td className="p-3.5 text-text-secondary">{item.expiry}</td>
                      <td className="p-3.5 text-text-secondary">{item.submitted}</td>
                      <td className="p-3.5">
                        <span className="inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium bg-amber-50 text-amber-700">
                          {item.status === "Menunggu persetujuan" ? copy.statuses.pendingApproval : copy.statuses.submitted}
                        </span>
                      </td>
                      <td className="p-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setNotice(copy.notice(copy.approve))}
                          className="text-action-link hover:underline"
                        >
                          {copy.approve}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {notice && <Toast message={notice} type="warning" onClose={() => setNotice("")} />}
      </div>
    </SuperadminShell>
  );
}
