"use client";

import { useState } from "react";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { useSubmitLock } from "@/lib/useSubmitLock";

const translations = {
  id: {
    categoryLabel: "Tempat Formulir",
    actionType: "Ubah / Tugaskan",
    titleDefault: "Judul formulir",
    nameLabel: "Nama",
    namePlaceholder: "Masukkan nama",
    categoryFieldLabel: "Kategori",
    categoryPlaceholder: "Pilih kategori",
    startDateLabel: "Tanggal mulai",
    startDatePlaceholder: "Masukkan tanggal",
    endDateLabel: "Tanggal selesai",
    endDatePlaceholder: "Masukkan tanggal",
    descLabel: "Keterangan",
    descPlaceholder: "Masukkan keterangan",
    attachmentLabel: "Lampiran",
    dropzoneMain: "Tarik file ke sini atau pilih",
    dropzoneSub: "PDF atau DOCX, maks 10 MB",
    progressLabel: "Progres unggah",
    notifyLabel: "Kirim notifikasi",
    notifyOptional: "(opsional)",
    cancel: "Batal",
    submit: "Simpan",
    processing: "Memproses…",
  },
  en: {
    categoryLabel: "Form Container",
    actionType: "Edit / Assign",
    titleDefault: "Form title",
    nameLabel: "Name",
    namePlaceholder: "Enter name",
    categoryFieldLabel: "Category",
    categoryPlaceholder: "Select category",
    startDateLabel: "Start date",
    startDatePlaceholder: "Enter date",
    endDateLabel: "End date",
    endDatePlaceholder: "Enter date",
    descLabel: "Description",
    descPlaceholder: "Enter description",
    attachmentLabel: "Attachment",
    dropzoneMain: "Drag file here or choose",
    dropzoneSub: "PDF or DOCX, max 10 MB",
    progressLabel: "Upload progress",
    notifyLabel: "Send notification",
    notifyOptional: "(optional)",
    cancel: "Cancel",
    submit: "Save",
    processing: "Processing…",
  },
} as const;

type ModalFormProps = {
  title?: string;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void | Promise<void>;
  children?: React.ReactNode;
  submitLabel?: string;
};

export function ModalForm({ title, isOpen, onClose, onSubmit, children, submitLabel }: ModalFormProps) {
  const { locale } = useEmployeeLocale();
  const copy = translations[locale];
  const [attachment, setAttachment] = useState<File | null>(null);
  const { locked, run } = useSubmitLock();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div 
        aria-hidden="true" 
        className="absolute inset-0" 
        onClick={onClose} 
      />
      <div className="relative w-full max-w-xl rounded-md border border-border-default bg-white shadow-xl z-10 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border-default px-6 py-4 bg-white">
          <span className="text-xs font-semibold text-text-secondary">{copy.categoryLabel}</span>
          <span className="text-xs font-semibold text-text-secondary">{copy.actionType}</span>
        </div>

        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          <h2 className="text-xl font-bold text-text-primary mb-4">
            {title ?? copy.titleDefault}
          </h2>

          {children ?? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.nameLabel}</label>
                  <input type="text" placeholder={copy.namePlaceholder} className="h-10 w-full rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.categoryFieldLabel}</label>
                  <select className="h-10 w-full rounded-sm border border-border-default px-3 text-sm bg-white outline-none focus:border-brand-navy">
                    <option value="">{copy.categoryPlaceholder}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.startDateLabel}</label>
                  <input type="text" placeholder={copy.startDatePlaceholder} className="h-10 w-full rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.endDateLabel}</label>
                  <input type="text" placeholder={copy.endDatePlaceholder} className="h-10 w-full rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.descLabel}</label>
                <input type="text" placeholder={copy.descPlaceholder} className="h-10 w-full rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.attachmentLabel}</label>
                <label className="flex cursor-pointer flex-col items-center justify-center border-2 border-dashed border-border-default rounded-md p-6 text-center transition-colors hover:bg-surface-selected/30">
                  <span className="text-sm font-semibold text-text-primary">{copy.dropzoneMain}</span>
                  <span className="mt-1 text-xs text-text-secondary">{copy.dropzoneSub}</span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(event) => setAttachment(event.target.files?.[0] ?? null)}
                  />
                </label>

                {attachment && (
                  <div className="mt-3 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-medium text-text-secondary">
                      <span>{copy.progressLabel}</span>
                      <span>100%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-border-default">
                      <div className="h-full w-full rounded-full bg-brand-navy" />
                    </div>
                    <p className="text-xs text-text-primary">{attachment.name}</p>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input type="checkbox" id="notify" className="rounded border-border-default" />
                <label htmlFor="notify" className="text-sm text-text-primary">
                  {copy.notifyLabel} <span className="text-text-secondary">{copy.notifyOptional}</span>
                </label>
              </div>
            </>
          )}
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
            onClick={() => void run(() => onSubmit())}
            disabled={locked}
            className="h-9 rounded-sm bg-brand-navy px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-sidebar disabled:cursor-wait disabled:opacity-60"
          >
            {locked ? copy.processing : (submitLabel ?? copy.submit)}
          </button>
        </div>
      </div>
    </div>
  );
}
