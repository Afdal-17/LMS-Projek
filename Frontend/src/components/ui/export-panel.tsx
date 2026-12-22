"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useEmployeeLocale } from "@/lib/employee-locale";

const translations = {
  id: {
    title: "Ekspor data",
    format: "Format",
    formatPlaceholder: "Pilih format",
    hint: "CSV, XLSX, PDF",
    period: "Periode",
    periodPlaceholder: "Pilih periode",
    includeHidden: "Sertakan kolom tersembunyi",
    cancel: "Batal",
    download: "Unduh",
  },
  en: {
    title: "Export data",
    format: "Format",
    formatPlaceholder: "Select format",
    hint: "CSV, XLSX, PDF",
    period: "Period",
    periodPlaceholder: "Select period",
    includeHidden: "Include hidden columns",
    cancel: "Cancel",
    download: "Download",
  },
} as const;

const formatOptions = ["CSV", "XLSX", "PDF"];

type ExportPanelProps = {
  periodPlaceholder: string;
  periodOptions: string[];
  onCancel: () => void;
  onDownload: (values: { format: string; period: string; includeHidden: boolean }) => void;
};

export function ExportPanel({ periodPlaceholder, periodOptions, onCancel, onDownload }: ExportPanelProps) {
  const { locale } = useEmployeeLocale();
  const copy = translations[locale];
  const [format, setFormat] = useState("");
  const [period, setPeriod] = useState("");
  const [includeHidden, setIncludeHidden] = useState(false);

  return (
    <div className="w-96 rounded-md border border-border-default bg-white">
      <div className="border-b border-border-default px-6 py-4">
        <h2 className="text-xl font-semibold text-text-primary">{copy.title}</h2>
      </div>

      <div className="space-y-4 px-6 py-5">
        <div>
          <label className="block text-sm font-bold text-text-primary" htmlFor="export-format">
            {copy.format}
          </label>
          <div className="relative mt-1.5">
            <select
              id="export-format"
              className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-9 text-sm text-text-primary outline-none focus:border-brand-navy"
              onChange={(e) => setFormat(e.target.value)}
              value={format}
            >
              <option value="">{copy.formatPlaceholder}</option>
              {formatOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary"
            />
          </div>
          <p className="mt-1.5 text-xs text-text-secondary">{copy.hint}</p>
        </div>

        <div>
          <label className="block text-sm font-bold text-text-primary" htmlFor="export-period">
            {copy.period}
          </label>
          <div className="relative mt-1.5">
            <select
              id="export-period"
              className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-9 text-sm text-text-primary outline-none focus:border-brand-navy"
              onChange={(e) => setPeriod(e.target.value)}
              value={period}
            >
              <option value="">{periodPlaceholder}</option>
              {periodOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary"
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-sm text-text-primary">
          <input
            checked={includeHidden}
            className="size-4 rounded-sm accent-brand-navy"
            type="checkbox"
            onChange={(e) => setIncludeHidden(e.target.checked)}
          />
          {copy.includeHidden}
        </label>
      </div>

      <div className="flex justify-end gap-2.5 border-t border-border-default px-6 py-4">
        <button
          type="button"
          onClick={onCancel}
          className="h-9 rounded-sm border border-border-default bg-white px-4 text-sm font-bold text-text-primary transition-colors hover:bg-surface-selected"
        >
          {copy.cancel}
        </button>
        <button
          type="button"
          onClick={() => onDownload({ format, period, includeHidden })}
          className="h-9 rounded-sm bg-brand-navy px-4 text-sm font-bold text-white transition-colors hover:bg-brand-sidebar"
        >
          {copy.download}
        </button>
      </div>
    </div>
  );
}
