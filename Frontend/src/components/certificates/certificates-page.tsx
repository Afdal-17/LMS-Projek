"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { Toast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-error-state";
import { certificateService } from "@/lib/certificateService";
import { getApiErrorMessage } from "@/lib/api";

interface CertificateRow {
  id: string;
  verification_id: string;
  status: string;
  issued_at?: string | null;
  expires_at?: string | null;
  course?: { title?: string; title_id?: string; title_en?: string } | null;
  template?: { name?: string } | null;
}

const translations = {
  id: {
    pageTitle: "Sertifikat",
    subtitle: "Sertifikat yang Anda miliki dan masa berlakunya.",
    active: "Aktif",
    expiring: "Segera berakhir / Kedaluwarsa",
    name: "Nama sertifikat",
    code: "ID Verifikasi",
    issued: "Diterbitkan",
    expires: "Berakhir",
    status: "Status",
    action: "Aksi",
    download: "Unduh",
    activeStatus: "Aktif",
    expiringStatus: "Segera berakhir",
    revokedStatus: "Dicabut",
    expiredStatus: "Kedaluwarsa",
    loading: "Memuat sertifikat...",
    emptyActive: "Belum ada sertifikat aktif.",
    emptyExpiring: "Tidak ada sertifikat yang segera berakhir.",
    downloadFailed: "Berkas sertifikat belum tersedia.",
    loadFailed: "Gagal memuat daftar sertifikat.",
  },
  en: {
    pageTitle: "Certificates",
    subtitle: "Your certificates and their validity periods.",
    active: "Active",
    expiring: "Expiring soon / Expired",
    name: "Certificate name",
    code: "Verification ID",
    issued: "Issued",
    expires: "Expires",
    status: "Status",
    action: "Action",
    download: "Download",
    activeStatus: "Active",
    expiringStatus: "Expiring soon",
    revokedStatus: "Revoked",
    expiredStatus: "Expired",
    loading: "Loading certificates...",
    emptyActive: "No active certificates yet.",
    emptyExpiring: "No expiring certificates.",
    downloadFailed: "Certificate file is not available.",
    loadFailed: "Failed to load certificates.",
  },
} as const;

export default function CertificatesPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const [certs, setCerts] = useState<CertificateRow[]>([]);
  const [now, setNow] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [actionNotice, setActionNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("warning");
  const copy = translations[locale];

  useEffect(() => {
    setNow(Date.now());
    setLoading(true);
    certificateService
      .getCertificates()
      .then((res) => setCerts(res?.data ?? []))
      .catch((err) => {
        setCerts([]);
        setNoticeType("warning");
        setActionNotice(getApiErrorMessage(err, copy.loadFailed));
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const thirtyDays = 30 * 24 * 60 * 60 * 1000;

  const expiringOrInactive = certs.filter((c) => {
    if (c.status !== "active") return true;
    if (!c.expires_at || now === 0) return false;
    return new Date(c.expires_at).getTime() - now <= thirtyDays;
  });

  const activeCerts = certs.filter((c) => !expiringOrInactive.includes(c));

  const formatDate = (date?: string | null) =>
    date
      ? new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(new Date(date))
      : "—";

  const handleDownload = async (id: string) => {
    try {
      const res = await certificateService.downloadCertificate(id);
      if (res?.data?.url) {
        window.open(res.data.url, "_blank", "noopener,noreferrer");
      } else {
        setNoticeType("warning");
        setActionNotice(copy.downloadFailed);
      }
    } catch (err) {
      setNoticeType("warning");
      setActionNotice(getApiErrorMessage(err, copy.downloadFailed));
    }
  };

  function renderTable(rows: CertificateRow[], emptyMessage: string) {
    if (rows.length === 0) {
      return <EmptyState message={emptyMessage} />;
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] table-fixed border-collapse text-left">
          <colgroup>
            <col className="w-[30%]" />
            <col className="w-[18%]" />
            <col className="w-[14%]" />
            <col className="w-[14%]" />
            <col className="w-[14%]" />
            <col className="w-[10%]" />
          </colgroup>
          <thead>
            <tr className="h-10 border-b border-border-default bg-[#F3F4F6] text-sm text-text-secondary">
              <th className="px-4 font-normal">{copy.name}</th>
              <th className="px-4 font-normal">{copy.code}</th>
              <th className="px-4 font-normal">{copy.issued}</th>
              <th className="px-4 font-normal">{copy.expires}</th>
              <th className="px-4 font-normal">{copy.status}</th>
              <th className="px-4 font-normal">{copy.action}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((certificate) => {
              const name =
                certificate.template?.name ||
                certificate.course?.title ||
                certificate.course?.title_id ||
                certificate.verification_id;
              const statusLabel =
                certificate.status === "revoked"
                  ? copy.revokedStatus
                  : certificate.status === "expired"
                    ? copy.expiredStatus
                    : certificate.expires_at && new Date(certificate.expires_at).getTime() - now <= thirtyDays
                      ? copy.expiringStatus
                      : copy.activeStatus;
              return (
                <tr className="h-[57px] border-b border-border-default text-sm text-text-primary" key={certificate.id}>
                  <th className="px-4 text-left font-normal">{name}</th>
                  <td className="px-4 font-mono text-xs text-text-secondary">{certificate.verification_id}</td>
                  <td className="px-4 text-text-secondary">{formatDate(certificate.issued_at)}</td>
                  <td className="px-4 text-text-secondary">{formatDate(certificate.expires_at)}</td>
                  <td className="px-4">
                    <span
                      className={`inline-flex rounded-sm px-2 py-1 text-xs leading-[18px] ${
                        certificate.status === "active"
                          ? "bg-[#DCFCE7] text-[#15803D]"
                          : "bg-[#FEF3C7] text-[#B45309]"
                      }`}
                    >
                      {statusLabel}
                    </span>
                  </td>
                  <td className="px-4">
                    <button
                      className="text-sm text-action-link hover:underline"
                      onClick={() => handleDownload(certificate.id)}
                      type="button"
                    >
                      {copy.download}
                    </button>
                  </td>
                </tr>
              );
            })}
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>
        <Link
          href="/verify-certificate"
          className="rounded-sm border border-border-default bg-white px-3.5 py-2 text-xs font-medium text-brand-navy hover:bg-surface-selected"
        >
          {locale === "id" ? "Verifikasi Sertifikat" : "Verify Certificate"}
        </Link>
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-text-secondary">{copy.loading}</p>
      ) : (
        <>
          <section aria-labelledby="active-certificates-heading" className="mt-6">
            <h2 className="mb-3 text-base font-semibold leading-6 text-text-primary" id="active-certificates-heading">
              {copy.active}
            </h2>
            {renderTable(activeCerts, copy.emptyActive)}
          </section>

          <section aria-labelledby="expiring-certificates-heading" className="mt-6">
            <h2 className="mb-3 text-base font-semibold leading-6 text-text-primary" id="expiring-certificates-heading">
              {copy.expiring}
            </h2>
            {renderTable(expiringOrInactive, copy.emptyExpiring)}
          </section>
        </>
      )}

      {actionNotice && <Toast message={actionNotice} type={noticeType} onClose={() => setActionNotice("")} />}
    </EmployeeShell>
  );
}
