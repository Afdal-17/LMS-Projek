"use client";

import { useState } from "react";
import { useEmployeeLocale } from "@/lib/employee-locale";

const translations = {
  id: {
    title: "Unggah dokumen SOP",
    dropzoneMain: "Tarik file ke sini atau pilih",
    dropzoneSub: "PDF atau DOCX, maks 10 MB",
    progressLabel: "Progres unggah",
    cancel: "Batal",
    upload: "Unggah",
  },
  en: {
    title: "Upload SOP Document",
    dropzoneMain: "Drag file here or choose",
    dropzoneSub: "PDF or DOCX, max 10 MB",
    progressLabel: "Upload progress",
    cancel: "Cancel",
    upload: "Upload",
  },
} as const;

type UploadModalProps = {
  title?: string;
  /** Dipanggil saat tombol Unggah diklik dengan file terpilih. true = sukses, modal menutup diri. */
  onSubmit: (file: File) => Promise<boolean> | boolean;
  onClose: () => void;
  /** Field formulir tambahan (wajib isi metadata, dkk.) di antara dropzone dan progres. */
  children?: React.ReactNode;
  uploading?: boolean;
  progress?: number;
};

export function UploadModal({ title, onSubmit, onClose, children, uploading = false, progress = 0 }: UploadModalProps) {
  const { locale } = useEmployeeLocale();
  const copy = translations[locale];
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const busy = uploading || submitting;

  const handleSubmit = async () => {
    if (!file || busy) return;
    setSubmitting(true);
    try {
      const ok = await onSubmit(file);
      if (ok) onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div 
        aria-hidden="true" 
        className="absolute inset-0" 
        onClick={onClose} 
      />
      <div className="relative w-full max-w-md rounded-md border border-border-default bg-white shadow-xl z-10 overflow-hidden">
        {/* Header */}
        <div className="border-b border-border-default px-6 py-4 bg-white">
          <h2 className="text-lg font-bold text-text-primary">
            {title ?? copy.title}
          </h2>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-border-default rounded-md p-8 cursor-pointer hover:bg-surface-selected/30 transition-colors text-center">
            <span className="text-sm font-semibold text-text-primary mb-1 break-all">
              {file ? file.name : copy.dropzoneMain}
            </span>
            <span className="text-xs text-text-secondary">{copy.dropzoneSub}</span>
            <input
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => {
                const selected = e.target.files?.[0];
                if (selected) setFile(selected);
              }}
            />
          </label>

          {children}

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-medium text-text-secondary">
              <span>{copy.progressLabel}</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 w-full bg-border-default rounded-full overflow-hidden">
              <div className="h-full bg-brand-navy rounded-full transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-border-default px-6 py-4 bg-[#F9FAFB]">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="h-9 rounded-sm border border-border-default bg-white px-4 text-sm font-semibold text-text-primary transition-colors hover:bg-surface-selected disabled:cursor-not-allowed disabled:opacity-50"
          >
            {copy.cancel}
          </button>
          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={!file || busy}
            className="h-9 rounded-sm bg-brand-navy px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-sidebar disabled:cursor-not-allowed disabled:opacity-50"
          >
            {copy.upload}
          </button>
        </div>
      </div>
    </div>
  );
}
