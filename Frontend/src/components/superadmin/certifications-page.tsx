"use client";

import { useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";

const translations = {
  id: {
    pageTitle: "Sertifikasi",
    subtitle: "Kelola template sertifikat, sertifikat terbit, dan perpanjangan.",
    tabs: {
      template: "Template",
      issued: "Sertifikat Terbit",
      renewal: "Perpanjangan",
    },
    statusFilter: "Status",
    nameSearch: "Cari nama",
    table: {
      certificate: "Nama sertifikat",
      employee: "Karyawan",
      issuedDate: "Diterbitkan",
      expiryDate: "Berakhir",
      status: "Status",
      action: "Aksi",
    },
    statuses: {
      active: "Aktif",
      expiring: "Segera berakhir",
      expired: "Kedaluwarsa",
    },
    view: "Lihat",
    renew: "Perpanjang",
    notice: (action: string) => `Aksi "${action}" belum terhubung ke backend.`,
  },
  en: {
    pageTitle: "Certifications",
    subtitle: "Manage certificate templates, issued certificates, and renewals.",
    tabs: {
      template: "Template",
      issued: "Issued Certificates",
      renewal: "Renewal",
    },
    statusFilter: "Status",
    nameSearch: "Search name",
    table: {
      certificate: "Certificate name",
      employee: "Employee",
      issuedDate: "Issued",
      expiryDate: "Expires",
      status: "Status",
      action: "Action",
    },
    statuses: {
      active: "Active",
      expiring: "Expiring soon",
      expired: "Expired",
    },
    view: "View",
    renew: "Renew",
    notice: (action: string) => `Action "${action}" is not connected to backend yet.`,
  },
} as const;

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
  const [activeTab, setActiveTab] = useState<"template" | "issued" | "renewal">("issued");
  const [statusFilter, setStatusFilter] = useState("");
  const [nameQuery, setNameQuery] = useState("");
  const [notice, setNotice] = useState("");

  const filteredIssued = issuedCertificatesData.filter(
    (item) =>
      (!statusFilter || item.status === statusFilter) &&
      (!nameQuery ||
        item.certificate.toLowerCase().includes(nameQuery.toLowerCase()) ||
        item.employee.toLowerCase().includes(nameQuery.toLowerCase())),
  );

  return (
    <SuperadminShell
      activePage="certifications"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <div className="space-y-6">
        <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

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
                    <th className="p-3.5">{copy.table.certificate}</th>
                    <th className="p-3.5">{copy.table.employee}</th>
                    <th className="p-3.5">{copy.table.issuedDate}</th>
                    <th className="p-3.5">{copy.table.expiryDate}</th>
                    <th className="p-3.5">{copy.table.status}</th>
                    <th className="p-3.5">{copy.table.action}</th>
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

        {/* Tab lainnya */}
        {activeTab !== "issued" && (
          <div className="border border-border-default p-8 text-center text-sm text-text-secondary">
            Tab {copy.tabs[activeTab]} siap dikonfigurasi.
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
