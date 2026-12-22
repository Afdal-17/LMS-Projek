"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { HrShell } from "./hr-shell";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { Toast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-error-state";
import { useEmployeeLocale } from "@/lib/employee-locale";

const translations = {
  id: {
    pageTitle: "Sertifikat",
    subtitles: {
      issued: "Sertifikat terbit dan masa berlakunya.",
      template: "Kelola template sertifikat untuk setiap program.",
      renewal: "Sertifikat yang perlu diperpanjang.",
    },
    tabs: {
      issued: "Sertifikat Terbit",
      template: "Template",
      renewal: "Perpanjangan",
    },
    statusFilter: "Status",
    searchPlaceholder: "Cari nama",
    issuedTable: {
      certificate: "Nama sertifikat",
      employee: "Karyawan",
      issued: "Diterbitkan",
      expires: "Berakhir",
      status: "Status",
      action: "Aksi",
    },
    templateTable: {
      template: "Nama template",
      program: "Program",
      changed: "Terakhir diubah",
      status: "Status",
      action: "Aksi",
    },
    renewalTable: {
      certificate: "Nama sertifikat",
      employee: "Karyawan",
      expires: "Berakhir",
      submitted: "Diajukan",
      status: "Status",
      action: "Aksi",
    },
    statuses: {
      active: "Aktif",
      expiringSoon: "Segera berakhir",
      expired: "Berakhir",
    },
    pendingStatus: "Menunggu persetujuan",
    view: "Lihat",
    renew: "Perpanjang",
    revoke: "Cabut",
    revokeSuccess: (name: string) => `Sertifikat "${name}" berhasil dicabut.`,
    edit: "Ubah",
    addTemplate: "Tambah template",
    approve: "Setujui",
    notice: (action: string, name: string) =>
      `Aksi "${action}"${name ? ` untuk "${name}"` : ""} belum terhubung ke backend.`,
    close: "Tutup",
  },
  en: {
    pageTitle: "Certificates",
    subtitles: {
      issued: "Issued certificates and their validity.",
      template: "Manage certificate templates for each program.",
      renewal: "Certificates that need renewal.",
    },
    tabs: {
      issued: "Issued Certificates",
      template: "Template",
      renewal: "Renewal",
    },
    statusFilter: "Status",
    searchPlaceholder: "Search name",
    issuedTable: {
      certificate: "Certificate name",
      employee: "Employee",
      issued: "Issued",
      expires: "Expires",
      status: "Status",
      action: "Action",
    },
    templateTable: {
      template: "Template name",
      program: "Program",
      changed: "Last changed",
      status: "Status",
      action: "Action",
    },
    renewalTable: {
      certificate: "Certificate name",
      employee: "Employee",
      expires: "Expires",
      submitted: "Submitted",
      status: "Status",
      action: "Action",
    },
    statuses: {
      active: "Active",
      expiringSoon: "Expiring soon",
      expired: "Expired",
    },
    pendingStatus: "Pending approval",
    view: "View",
    renew: "Renew",
    revoke: "Revoke",
    revokeSuccess: (name: string) => `Certificate "${name}" revoked successfully.`,
    edit: "Edit",
    addTemplate: "Add template",
    approve: "Approve",
    notice: (action: string, name: string) =>
      `Action "${action}"${name ? ` for "${name}"` : ""} is not connected to backend yet.`,
    close: "Close",
  },
} as const;

const issuedRows = [
  { certificate: "Keselamatan Kerja Dasar", employee: "Ayu Pratiwi", issued: "04 Des 2026", expires: "04 Des 2027", status: "active" },
  { certificate: "Analisis Data Dasar", employee: "Bagas Ramadhan", issued: "05 Des 2026", expires: "05 Des 2027", status: "active" },
  { certificate: "Kepatuhan SOP Operasional", employee: "Citra Maharani", issued: "15 Jan 2026", expires: "15 Jan 2027", status: "expiringSoon" },
  { certificate: "Audit Internal", employee: "Dimas Saputra", issued: "02 Des 2025", expires: "02 Des 2026", status: "expired" },
  { certificate: "Komunikasi Pelanggan", employee: "Nabila Putri", issued: "08 Des 2026", expires: "08 Des 2027", status: "active" },
] as const;

const templateRows = [
  { template: "Sertifikat Keselamatan Kerja", program: "Keselamatan Kerja Dasar", changed: "04 Des 2026", status: "active" },
  { template: "Sertifikat Analisis Data", program: "Analisis Data Dasar", changed: "05 Des 2026", status: "active" },
  { template: "Sertifikat Kepatuhan SOP", program: "Kepatuhan SOP Operasional", changed: "18 Nov 2026", status: "active" },
  { template: "Sertifikat Audit Internal", program: "Audit Internal", changed: "02 Des 2026", status: "active" },
  { template: "Sertifikat Komunikasi Pelanggan", program: "Komunikasi Pelanggan", changed: "08 Des 2026", status: "active" },
] as const;

const renewalRows = [
  { certificate: "Sertifikat Keselamatan Kerja", employee: "Ayu Pratiwi", expires: "31 Agustus 2026", submitted: "18 Agustus 2026", status: "pending" },
  { certificate: "Sertifikat Layanan Pelanggan", employee: "Citra Maharani", expires: "2 September 2026", submitted: "18 Agustus 2026", status: "pending" },
  { certificate: "Sertifikat Perlindungan Data", employee: "Eka Ramadhani", expires: "5 September 2026", submitted: "17 Agustus 2026", status: "pending" },
  { certificate: "Sertifikat Kepemimpinan", employee: "Fajar Hidayat", expires: "7 September 2026", submitted: "17 Agustus 2026", status: "pending" },
  { certificate: "Sertifikat Keselamatan Kerja", employee: "Hana Lestari", expires: "9 September 2026", submitted: "16 Agustus 2026", status: "pending" },
] as const;

const statusStyles: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700",
  expiringSoon: "bg-amber-50 text-amber-600",
  expired: "bg-[#F3F4F6] text-[#6B7280]",
  pending: "bg-[#F3F4F6] text-[#374151]",
};

type Tab = "issued" | "template" | "renewal";

export default function HrCertificatesPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [tab, setTab] = useState<Tab>("issued");
  const [issuedStatus, setIssuedStatus] = useState("");
  const [search, setSearch] = useState("");
  const [renewalStatus, setRenewalStatus] = useState("");
  const [notice, setNotice] = useState("");
  const [revokingCert, setRevokingCert] = useState<string | null>(null);

  const showNotice = (action: string, name = "") => setNotice(copy.notice(action, name));

  const filteredIssued = issuedRows.filter(
    (row) =>
      (!issuedStatus || row.status === issuedStatus) &&
      (!search ||
        row.certificate.toLowerCase().includes(search.toLowerCase()) ||
        row.employee.toLowerCase().includes(search.toLowerCase())),
  );
  const filteredRenewals = renewalRows.filter(
    (row) => !renewalStatus || row.status === renewalStatus,
  );

  const tabs: { id: Tab; label: string }[] = [
    { id: "issued", label: copy.tabs.issued },
    { id: "template", label: copy.tabs.template },
    { id: "renewal", label: copy.tabs.renewal },
  ];

  return (
    <HrShell
      activePage="certificates"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <div className="space-y-6">
        <p className="text-sm leading-5 text-text-secondary">{copy.subtitles[tab]}</p>

        {/* Tab: Sertifikat Terbit / Template / Perpanjangan */}
        <nav aria-label={copy.pageTitle} className="border-b border-border-default">
          <div className="flex gap-6">
            {tabs.map(({ id, label }) => {
              const active = id === tab;
              return (
                <button
                  aria-current={active ? "page" : undefined}
                  className={`-mb-px border-b-2 pb-3 text-sm ${
                    active
                      ? "border-brand-navy font-semibold text-text-primary"
                      : "border-transparent text-text-secondary hover:text-text-primary"
                  }`}
                  key={id}
                  onClick={() => setTab(id)}
                  type="button"
                >
                  {label}
                </button>
              );
            })}
          </div>
        </nav>

        {tab === "issued" && (
          <>
            {/* Filter: Status, Cari nama */}
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative w-full sm:w-56">
                <select
                  aria-label={copy.statusFilter}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                  onChange={(event) => setIssuedStatus(event.target.value)}
                  value={issuedStatus}
                >
                  <option value="">{copy.statusFilter}</option>
                  <option value="active">{copy.statuses.active}</option>
                  <option value="expiringSoon">{copy.statuses.expiringSoon}</option>
                  <option value="expired">{copy.statuses.expired}</option>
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
                  {
                    key: "status",
                    label: copy.statusFilter,
                    onChange: setIssuedStatus,
                    options: [
                      { label: copy.statuses.active, value: "active" },
                      { label: copy.statuses.expiringSoon, value: "expiringSoon" },
                      { label: copy.statuses.expired, value: "expired" },
                    ],
                    placeholder: copy.statusFilter,
                    value: issuedStatus,
                  },
                ]}
                onReset={() => setIssuedStatus("")}
              />
            </div>

            {/* Tabel sertifikat terbit */}
            {filteredIssued.length === 0 ? (
              <EmptyState />
            ) : (
            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[1000px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[22%]" />
                  <col className="w-[15%]" />
                  <col className="w-[15%]" />
                  <col className="w-[15%]" />
                  <col className="w-[16%]" />
                  <col className="w-[17%]" />
                </colgroup>
                <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-primary">
                  <tr>
                    <th className="p-3.5">{copy.issuedTable.certificate}</th>
                    <th className="p-3.5">{copy.issuedTable.employee}</th>
                    <th className="p-3.5">{copy.issuedTable.issued}</th>
                    <th className="p-3.5">{copy.issuedTable.expires}</th>
                    <th className="p-3.5">{copy.issuedTable.status}</th>
                    <th className="p-3.5">{copy.issuedTable.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {filteredIssued.map((row) => (
                    <tr className="hover:bg-surface-selected/50" key={`${row.certificate}-${row.employee}`}>
                      <td className="truncate p-3.5 font-medium text-text-primary">{row.certificate}</td>
                      <td className="truncate p-3.5 text-text-secondary">{row.employee}</td>
                      <td className="truncate p-3.5 text-text-secondary">{row.issued}</td>
                      <td className="truncate p-3.5 text-text-secondary">{row.expires}</td>
                      <td className="p-3.5">
                        <span
                          className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${statusStyles[row.status]}`}
                        >
                          {copy.statuses[row.status as keyof typeof copy.statuses]}
                        </span>
                      </td>
                      <td className="p-3.5 whitespace-nowrap">
                        <button
                          className="text-[#2563EB] hover:opacity-80"
                          onClick={() => showNotice(copy.view, row.certificate)}
                          type="button"
                        >
                          {copy.view}
                        </button>
                        <span className="mx-1.5 text-text-secondary">·</span>
                        <button
                          className="text-[#2563EB] hover:opacity-80"
                          onClick={() => setRevokingCert(row.certificate)}
                          type="button"
                        >
                          {copy.revoke}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            )}
          </>
        )}

        {tab === "template" && (
          <>
            {/* Tombol Tambah template */}
            <div className="flex justify-end">
              <button
                className="rounded-sm bg-brand-navy px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
                onClick={() => showNotice(copy.addTemplate)}
                type="button"
              >
                {copy.addTemplate}
              </button>
            </div>

            {/* Tabel template sertifikat */}
            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[26%]" />
                  <col className="w-[24%]" />
                  <col className="w-[18%]" />
                  <col className="w-[16%]" />
                  <col className="w-[16%]" />
                </colgroup>
                <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-primary">
                  <tr>
                    <th className="p-3.5">{copy.templateTable.template}</th>
                    <th className="p-3.5">{copy.templateTable.program}</th>
                    <th className="p-3.5">{copy.templateTable.changed}</th>
                    <th className="p-3.5">{copy.templateTable.status}</th>
                    <th className="p-3.5">{copy.templateTable.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {templateRows.map((row) => (
                    <tr className="hover:bg-surface-selected/50" key={row.template}>
                      <td className="truncate p-3.5 font-medium text-text-primary">{row.template}</td>
                      <td className="truncate p-3.5 text-text-secondary">{row.program}</td>
                      <td className="truncate p-3.5 text-text-secondary">{row.changed}</td>
                      <td className="p-3.5">
                        <span
                          className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${statusStyles[row.status]}`}
                        >
                          {copy.statuses[row.status as keyof typeof copy.statuses]}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <button
                          className="text-[#2563EB] hover:opacity-80"
                          onClick={() => showNotice(copy.edit, row.template)}
                          type="button"
                        >
                          {copy.edit}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === "renewal" && (
          <>
            {/* Filter: Status */}
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative w-full sm:w-56">
                <select
                  aria-label={copy.statusFilter}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                  onChange={(event) => setRenewalStatus(event.target.value)}
                  value={renewalStatus}
                >
                  <option value="">{copy.statusFilter}</option>
                  <option value="pending">{copy.pendingStatus}</option>
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary"
                />
              </div>

              <FilterTrigger
                fields={[
                  {
                    key: "status",
                    label: copy.statusFilter,
                    onChange: setRenewalStatus,
                    options: [{ label: copy.pendingStatus, value: "pending" }],
                    placeholder: copy.statusFilter,
                    value: renewalStatus,
                  },
                ]}
                onReset={() => setRenewalStatus("")}
              />
            </div>

            {/* Tabel perpanjangan */}
            {filteredRenewals.length === 0 ? (
              <EmptyState />
            ) : (
            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[950px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[24%]" />
                  <col className="w-[16%]" />
                  <col className="w-[16%]" />
                  <col className="w-[16%]" />
                  <col className="w-[18%]" />
                  <col className="w-[10%]" />
                </colgroup>
                <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-primary">
                  <tr>
                    <th className="p-3.5">{copy.renewalTable.certificate}</th>
                    <th className="p-3.5">{copy.renewalTable.employee}</th>
                    <th className="p-3.5">{copy.renewalTable.expires}</th>
                    <th className="p-3.5">{copy.renewalTable.submitted}</th>
                    <th className="p-3.5">{copy.renewalTable.status}</th>
                    <th className="p-3.5">{copy.renewalTable.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {filteredRenewals.map((row) => (
                    <tr className="hover:bg-surface-selected/50" key={`${row.certificate}-${row.employee}`}>
                      <td className="truncate p-3.5 font-medium text-text-primary">{row.certificate}</td>
                      <td className="truncate p-3.5 text-text-secondary">{row.employee}</td>
                      <td className="truncate p-3.5 text-text-secondary">{row.expires}</td>
                      <td className="truncate p-3.5 text-text-secondary">{row.submitted}</td>
                      <td className="p-3.5">
                        <span className="inline-flex rounded-full bg-[#F3F4F6] px-2.5 py-0.5 text-xs font-medium text-[#374151]">
                          {copy.pendingStatus}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <button
                          className="text-[#2563EB] hover:opacity-80"
                          onClick={() => showNotice(copy.approve, row.certificate)}
                          type="button"
                        >
                          {copy.approve}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            )}
          </>
        )}

        {revokingCert && (
          <ConfirmModal
            danger
            title={locale === "id" ? "Konfirmasi pencabutan" : "Revocation confirmation"}
            message={
              locale === "id"
                ? `Cabut sertifikat "${revokingCert}"? Tindakan ini tidak dapat dibatalkan.`
                : `Revoke certificate "${revokingCert}"? This action cannot be undone.`
            }
            actionLabel={copy.revoke}
            onConfirm={() => {
              setNotice(copy.revokeSuccess(revokingCert));
              setRevokingCert(null);
            }}
            onClose={() => setRevokingCert(null)}
          />
        )}

        {notice && <Toast message={notice} onClose={() => setNotice("")} />}
      </div>
    </HrShell>
  );
}
