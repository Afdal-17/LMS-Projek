"use client";

import { useEmployeeLocale } from "@/lib/employee-locale";

const translations = {
  id: {
    library: "Pustaka SOP",
    download: "Unduh",
    infoTitle: "Informasi dokumen",
    code: "Kode",
    version: "Versi",
    effective: "Berlaku",
    confirm: "Konfirmasi",
    close: "Tutup",
    pageOf: (current: number, total: number) => `${current} / ${total}`,
  },
  en: {
    library: "SOP Library",
    download: "Download",
    infoTitle: "Document information",
    code: "Code",
    version: "Version",
    effective: "Effective",
    confirm: "Confirm",
    close: "Close",
    pageOf: (current: number, total: number) => `${current} / ${total}`,
  },
} as const;

type ViewerSopModalProps = {
  title: string;
  breadcrumb?: string[];
  page?: number;
  totalPages?: number;
  code?: string;
  version?: string;
  effective?: string;
  fileUrl?: string | null;
  confirmDisabled?: boolean;
  onDownload?: () => void;
  onConfirm?: () => void;
  onClose: () => void;
};

export function ViewerSopModal({
  title,
  breadcrumb,
  page = 1,
  totalPages = 1,
  code = "SOP-KSL-01",
  version = "1.2",
  effective = "-",
  fileUrl,
  confirmDisabled,
  onDownload,
  onConfirm,
  onClose,
}: ViewerSopModalProps) {
  const { locale } = useEmployeeLocale();
  const copy = translations[locale];
  const crumbs = breadcrumb ?? [copy.library, title];

  const infoRows = [
    { label: copy.code, value: code },
    { label: copy.version, value: version },
    { label: copy.effective, value: effective },
  ];

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white" role="dialog" aria-modal="true" aria-label={title}>
      {/* Breadcrumb */}
      <div className="border-b border-border-default px-6 py-3 text-sm text-text-primary">
        {crumbs.map((crumb, index) => (
          <span key={crumb}>
            {index > 0 && <span className="mx-1.5 text-text-secondary">&gt;</span>}
            <span className={index === crumbs.length - 1 ? "font-semibold" : "text-text-secondary"}>{crumb}</span>
          </span>
        ))}
      </div>

      {/* Toolbar: halaman + unduh */}
      <div className="flex items-center justify-between border-b border-border-default px-6 py-3">
        <span className="text-sm font-semibold text-text-primary">{copy.pageOf(page, totalPages)}</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-sm border border-border-default bg-white px-4 text-sm font-semibold text-text-primary transition-colors hover:bg-surface-selected"
          >
            {copy.close}
          </button>
          <button
            type="button"
            onClick={() => (onDownload ? onDownload() : onConfirm?.())}
            className="h-9 rounded-sm bg-brand-navy px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-sidebar"
          >
            {copy.download}
          </button>
        </div>
      </div>

      {/* Body: kanvas dokumen + panel informasi */}
      <div className="flex min-h-0 flex-1">
        <div className="flex flex-1 items-start justify-center overflow-y-auto bg-[#E5E5E5] p-6">
          {fileUrl ? (
            <iframe
              src={fileUrl}
              title={title}
              className="h-full min-h-[700px] w-full max-w-[900px] border border-border-default bg-white shadow-sm"
            />
          ) : (
            <div className="w-full max-w-[500px] min-h-[700px] bg-white shadow-sm p-12 space-y-4">
              <div className="h-4 w-40 rounded-sm bg-[#D1D5DB]" />
              <div className="h-2.5 w-full rounded-sm bg-[#E5E7EB]" />
              <div className="h-2.5 w-11/12 rounded-sm bg-[#E5E7EB]" />
              <div className="h-2.5 w-10/12 rounded-sm bg-[#E5E7EB]" />
              <div className="h-2.5 w-9/12 rounded-sm bg-[#E5E7EB]" />
              <div className="h-2.5 w-8/12 rounded-sm bg-[#E5E7EB]" />
            </div>
          )}
        </div>

        <aside className="w-80 shrink-0 overflow-y-auto border-l border-border-default bg-white p-6">
          <h3 className="text-base font-bold text-text-primary mb-4">{copy.infoTitle}</h3>
          <dl className="space-y-0">
            {infoRows.map((row) => (
              <div key={row.label} className="flex items-center justify-between border-b border-border-default py-3">
                <dt className="text-sm text-text-secondary">{row.label}</dt>
                <dd className="text-sm font-semibold text-text-primary">{row.value}</dd>
              </div>
            ))}
          </dl>
          <button
            type="button"
            disabled={confirmDisabled}
            onClick={() => onConfirm?.()}
            className="mt-6 h-9 rounded-sm bg-brand-navy px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-sidebar disabled:opacity-50"
          >
            {copy.confirm}
          </button>
        </aside>
      </div>
    </div>
  );
}
