"use client";

import { useEmployeeLocale } from "@/lib/employee-locale";

const translations = {
  id: {
    close: "Tutup",
    edit: "Ubah",
  },
  en: {
    close: "Close",
    edit: "Edit",
  },
} as const;

export type DrawerField = {
  label: string;
  value: React.ReactNode;
};

type DrawerDetailProps = {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  fields?: DrawerField[];
  actionLabel?: string;
  onAction?: () => void;
  children?: React.ReactNode;
};

export function DrawerDetail({
  title,
  isOpen,
  onClose,
  fields,
  actionLabel,
  onAction,
  children,
}: DrawerDetailProps) {
  const { locale } = useEmployeeLocale();
  const copy = translations[locale];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-label={title}>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
      />
      <div className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border-default px-6 py-4">
          <h2 className="text-lg font-bold text-text-primary">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-semibold text-text-secondary transition-colors hover:text-text-primary"
          >
            {copy.close}
          </button>
        </div>

        {/* Body: baris label | value */}
        <div className="flex-1 overflow-y-auto px-6">
          {fields?.map((field) => (
            <div key={field.label} className="flex items-start gap-6 border-b border-border-default py-4">
              <span className="w-32 shrink-0 text-sm text-text-secondary">{field.label}</span>
              <span className="flex-1 text-sm font-semibold text-text-primary">{field.value}</span>
            </div>
          ))}
          {children}
        </div>

        {/* Footer: Ubah (navy) + Tutup */}
        <div className="flex items-center justify-between border-t border-border-default px-6 py-4">
          {onAction ? (
            <button
              type="button"
              onClick={onAction}
              className="h-9 rounded-sm bg-brand-navy px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-sidebar"
            >
              {actionLabel ?? copy.edit}
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-sm border border-border-default bg-white px-5 text-sm font-semibold text-text-primary transition-colors hover:bg-surface-selected"
          >
            {copy.close}
          </button>
        </div>
      </div>
    </div>
  );
}
