"use client";

import { useEmployeeLocale } from "@/lib/employee-locale";

const translations = {
  id: {
    empty: "Kosong",
    error: "Galat",
    loading: "Memuat",
    emptyMessage: "Belum ada data untuk ditampilkan.",
    errorMessage: "Data gagal dimuat.",
    retry: "Coba lagi",
  },
  en: {
    empty: "Empty",
    error: "Error",
    loading: "Loading",
    emptyMessage: "No data to display yet.",
    errorMessage: "Failed to load data.",
    retry: "Retry",
  },
} as const;

function StateCard({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-md border border-border-default bg-white overflow-hidden">
      <div className="border-b border-border-default px-5 py-3.5 text-sm font-bold text-text-primary">
        {label}
      </div>
      <div className="flex min-h-[160px] items-center justify-center px-5 py-8">{children}</div>
    </div>
  );
}

type EmptyStateProps = {
  message?: string;
};

export function EmptyState({ message }: EmptyStateProps) {
  const { locale } = useEmployeeLocale();
  const copy = translations[locale];

  return (
    <StateCard label={copy.empty}>
      <p className="text-sm text-text-primary">{message ?? copy.emptyMessage}</p>
    </StateCard>
  );
}

type ErrorStateProps = {
  message?: string;
  onRetry?: () => void;
};

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  const { locale } = useEmployeeLocale();
  const copy = translations[locale];

  return (
    <StateCard label={copy.error}>
      <div className="flex flex-col items-center gap-3">
        <p className="text-sm text-text-primary">{message ?? copy.errorMessage}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="h-9 rounded-sm bg-brand-navy px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-sidebar"
          >
            {copy.retry}
          </button>
        )}
      </div>
    </StateCard>
  );
}

type LoadingStateProps = {
  rows?: number;
};

export function LoadingState({ rows = 3 }: LoadingStateProps) {
  const { locale } = useEmployeeLocale();
  const copy = translations[locale];

  return (
    <StateCard label={copy.loading}>
      <div className="w-full space-y-3">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="flex items-center gap-4">
            <div className="h-3 flex-1 rounded-sm bg-[#D1D5DB] animate-pulse" />
            <div className="h-3 w-24 rounded-sm bg-[#E5E7EB] animate-pulse" />
          </div>
        ))}
      </div>
    </StateCard>
  );
}
