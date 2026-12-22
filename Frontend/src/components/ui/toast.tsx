"use client";

import { useEffect } from "react";
import { useEmployeeLocale } from "@/lib/employee-locale";

type ToastType = "success" | "error" | "warning";

type ToastProps = {
  message: string;
  type?: ToastType;
  onClose: () => void;
  duration?: number;
};

const styles: Record<ToastType, { border: string; label: string }> = {
  success: { border: "border-l-green-600", label: "text-green-600" },
  error: { border: "border-l-red-600", label: "text-red-600" },
  warning: { border: "border-l-yellow-400", label: "text-yellow-500" },
};

const labels: Record<ToastType, { id: string; en: string }> = {
  success: { id: "Berhasil", en: "Success" },
  error: { id: "Gagal", en: "Failed" },
  warning: { id: "Peringatan", en: "Warning" },
};

export function Toast({ message, type = "success", onClose, duration = 3000 }: ToastProps) {
  const { locale } = useEmployeeLocale();

  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const style = styles[type];
  const label = labels[type][locale];

  return (
    <div
      aria-live="polite"
      className={`fixed right-6 top-6 z-50 w-80 rounded-md border border-border-default border-l-4 bg-white px-4 py-3 shadow-md ${style.border}`}
      role="status"
    >
      <p className={`text-xs font-bold ${style.label}`}>{label}</p>
      <p className="mt-0.5 text-sm text-text-primary">{message}</p>
    </div>
  );
}
