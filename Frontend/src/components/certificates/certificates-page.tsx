"use client";

import { useState } from "react";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";

const certificates = {
  id: {
    active: [
      {
        name: "Orientasi Karyawan Baru",
        issued: "28 Nov 2026",
        expires: "28 Nov 2027",
      },
      {
        name: "Keselamatan dan Kesehatan Kerja",
        issued: "01 Des 2026",
        expires: "01 Des 2027",
      },
    ],
    expiring: [
      {
        name: "Keamanan Informasi Dasar",
        issued: "22 Des 2025",
        expires: "22 Des 2026",
      },
    ],
  },
  en: {
    active: [
      {
        name: "New Employee Orientation",
        issued: "28 Nov 2026",
        expires: "28 Nov 2027",
      },
      {
        name: "Occupational Health and Safety",
        issued: "01 Dec 2026",
        expires: "01 Dec 2027",
      },
    ],
    expiring: [
      {
        name: "Information Security Basics",
        issued: "22 Dec 2025",
        expires: "22 Dec 2026",
      },
    ],
  },
} as const;

const translations = {
  id: {
    pageTitle: "Sertifikat",
    subtitle: "Sertifikat yang Anda miliki dan masa berlakunya.",
    active: "Aktif",
    expiring: "Segera berakhir",
    name: "Nama sertifikat",
    issued: "Diterbitkan",
    expires: "Berakhir",
    status: "Status",
    action: "Aksi",
    download: "Unduh",
    renew: "Perpanjang",
    activeStatus: "Aktif",
    expiringStatus: "Segera berakhir",
    unavailable: (action: string, name: string) =>
      `${action} sertifikat "${name}" belum tersedia karena layanan sertifikat belum terhubung.`,
    closeNotice: "Tutup pemberitahuan",
    close: "Tutup",
  },
  en: {
    pageTitle: "Certificates",
    subtitle: "Your certificates and their validity periods.",
    active: "Active",
    expiring: "Expiring soon",
    name: "Certificate name",
    issued: "Issued",
    expires: "Expires",
    status: "Status",
    action: "Action",
    download: "Download",
    renew: "Renew",
    activeStatus: "Active",
    expiringStatus: "Expiring soon",
    unavailable: (action: string, name: string) =>
      `${action} for "${name}" is unavailable because the certificate service is not connected yet.`,
    closeNotice: "Close notification",
    close: "Close",
  },
} as const;

type Certificate = {
  name: string;
  issued: string;
  expires: string;
};

export default function CertificatesPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const [actionNotice, setActionNotice] = useState("");
  const copy = translations[locale];

  function renderTable(
    rows: readonly Certificate[],
    status: "active" | "expiring",
  ) {
    const statusLabel =
      status === "active" ? copy.activeStatus : copy.expiringStatus;

    return (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] table-fixed border-collapse text-left">
          <colgroup>
            <col className="w-[30%]" />
            <col className="w-[14%]" />
            <col className="w-[14%]" />
            <col className="w-[14%]" />
            <col className="w-[28%]" />
          </colgroup>
          <thead>
            <tr className="h-10 border-b border-border-default bg-[#F3F4F6] text-sm text-text-secondary">
              <th className="px-4 font-normal">{copy.name}</th>
              <th className="px-4 font-normal">{copy.issued}</th>
              <th className="px-4 font-normal">{copy.expires}</th>
              <th className="px-4 font-normal">{copy.status}</th>
              <th className="px-4 font-normal">{copy.action}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((certificate) => (
              <tr
                className="h-[57px] border-b border-border-default text-sm text-text-primary"
                key={certificate.name}
              >
                <th className="px-4 text-left font-normal">
                  {certificate.name}
                </th>
                <td className="px-4 text-text-secondary">
                  {certificate.issued}
                </td>
                <td className="px-4 text-text-secondary">
                  {certificate.expires}
                </td>
                <td className="px-4">
                  <span
                    className={`inline-flex rounded-sm px-2 py-1 text-xs leading-[18px] ${
                      status === "active"
                        ? "bg-[#DCFCE7] text-[#15803D]"
                        : "bg-[#FEF3C7] text-[#B45309]"
                    }`}
                  >
                    {statusLabel}
                  </span>
                </td>
                <td className="px-4">
                  <div className="flex items-center gap-6">
                    <button
                      className="text-sm text-action-link hover:underline"
                      onClick={() =>
                        setActionNotice(
                          copy.unavailable(copy.download, certificate.name),
                        )
                      }
                      type="button"
                    >
                      {copy.download}
                    </button>
                    {status === "expiring" && (
                      <button
                        className="text-sm text-action-link hover:underline"
                        onClick={() =>
                          setActionNotice(
                            copy.unavailable(copy.renew, certificate.name),
                          )
                        }
                        type="button"
                      >
                        {copy.renew}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <EmployeeShell
      activePage="certificates"
      locale={locale}
      onLocaleChange={(nextLocale) => {
        setLocale(nextLocale);
        setActionNotice("");
      }}
      pageTitle={copy.pageTitle}
    >
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      <section aria-labelledby="active-certificates-heading" className="mt-6">
        <h2
          className="mb-3 text-base font-semibold leading-6 text-text-primary"
          id="active-certificates-heading"
        >
          {copy.active}
        </h2>
        {renderTable(certificates[locale].active, "active")}
      </section>

      <section aria-labelledby="expiring-certificates-heading" className="mt-6">
        <h2
          className="mb-3 text-base font-semibold leading-6 text-text-primary"
          id="expiring-certificates-heading"
        >
          {copy.expiring}
        </h2>
        {renderTable(certificates[locale].expiring, "expiring")}
      </section>

      {actionNotice && (
        <div
          aria-live="polite"
          className="mt-4 flex items-center justify-between gap-4 border border-border-default bg-[#F9FAFB] px-4 py-3 text-sm text-text-secondary"
          role="status"
        >
          <span>{actionNotice}</span>
          <button
            aria-label={copy.closeNotice}
            className="shrink-0 text-action-link hover:underline"
            onClick={() => setActionNotice("")}
            type="button"
          >
            {copy.close}
          </button>
        </div>
      )}
    </EmployeeShell>
  );
}
