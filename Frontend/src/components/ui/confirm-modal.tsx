"use client";

import { useState } from "react";
import { useEmployeeLocale } from "@/lib/employee-locale";

const translations = {
  id: {
    netralLabel: "Netral",
    bahayaLabel: "Bahaya",
    reasonLabel: "Alasan (opsional)",
    reasonPlaceholder: "Tulis alasan",
    cancel: "Batal",
    proceed: "Lanjutkan",
    deactivate: "Nonaktifkan",
  },
  en: {
    netralLabel: "Neutral",
    bahayaLabel: "Danger",
    reasonLabel: "Reason (optional)",
    reasonPlaceholder: "Type reason",
    cancel: "Cancel",
    proceed: "Proceed",
    deactivate: "Deactivate",
  },
} as const;

type ConfirmModalProps = {
  title?: string;
  message?: string;
  danger?: boolean;
  actionLabel?: string;
  onConfirm: (reason?: string) => void;
  onClose: () => void;
};

export function ConfirmModal({ title, message, danger = false, actionLabel, onConfirm, onClose }: ConfirmModalProps) {
  const { locale } = useEmployeeLocale();
  const copy = translations[locale];
  const [reason, setReason] = useState("");

  const defaultTitle = danger 
    ? (locale === "id" ? "Konfirmasi penonaktifan" : "Deactivation confirmation") 
    : (locale === "id" ? "Konfirmasi tindakan" : "Action confirmation");

  const defaultMessage = danger
    ? (locale === "id" ? "Tindakan ini akan menonaktifkan item yang dipilih." : "This action will deactivate the selected item.")
    : (locale === "id" ? "Lanjutkan tindakan ini?" : "Proceed with this action?");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div 
        aria-hidden="true" 
        className="absolute inset-0" 
        onClick={onClose} 
      />
      <div className="relative w-full max-w-md rounded-md border border-border-default bg-white shadow-lg z-10 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border-default px-6 py-4 bg-white">
          <span className={`text-xs font-semibold ${danger ? "text-red-600" : "text-text-secondary"}`}>
            {danger ? copy.bahayaLabel : copy.netralLabel}
          </span>
          <span className={`text-xs font-semibold ${danger ? "text-red-600" : "text-text-secondary"}`}>
            {danger ? copy.deactivate : (locale === "id" ? "Ingatkan / Perpanjang" : "Remind / Renew")}
          </span>
        </div>

        <div className="p-6 space-y-4">
          <h2 className="text-lg font-bold text-text-primary">
            {title ?? defaultTitle}
          </h2>
          <p className="text-sm text-text-secondary">
            {message ?? defaultMessage}
          </p>

          <div>
            <label className="block text-xs font-semibold text-text-secondary mb-1">
              {copy.reasonLabel}
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={copy.reasonPlaceholder}
              className="h-10 w-full rounded-sm border border-border-default px-3 text-sm text-text-primary outline-none focus:border-brand-navy"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-border-default px-6 py-4 bg-[#F9FAFB]">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-sm border border-border-default bg-white px-4 text-sm font-semibold text-text-primary transition-colors hover:bg-surface-selected"
          >
            {copy.cancel}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm(reason);
              onClose();
            }}
            className={`h-9 rounded-sm px-4 text-sm font-semibold text-white transition-colors ${
              danger 
                ? "bg-red-600 hover:bg-red-700" 
                : "bg-brand-navy hover:bg-brand-sidebar"
            }`}
          >
            {actionLabel ?? (danger ? copy.deactivate : copy.proceed)}
          </button>
        </div>
      </div>
    </div>
  );
}
