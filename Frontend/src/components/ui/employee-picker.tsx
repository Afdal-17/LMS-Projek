"use client";

import { useState } from "react";
import { useEmployeeLocale } from "@/lib/employee-locale";

const translations = {
  id: {
    title: "Pilih karyawan",
    search: "Cari nama karyawan",
    selected: "Dipilih",
    cancel: "Batal",
    confirm: (count: number) => `Pilih (${count})`,
  },
  en: {
    title: "Select employees",
    search: "Search employee name",
    selected: "Selected",
    cancel: "Cancel",
    confirm: (count: number) => `Select (${count})`,
  },
} as const;

type EmployeePickerProps = {
  employees: { id: string; name: string }[];
  initialSelected?: string[];
  onConfirm: (ids: string[]) => void;
  onClose: () => void;
};

export function EmployeePicker({ employees, initialSelected = [], onConfirm, onClose }: EmployeePickerProps) {
  const { locale } = useEmployeeLocale();
  const copy = translations[locale];
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>(initialSelected);

  const visible = employees.filter((employee) =>
    employee.name.toLowerCase().includes(query.toLowerCase()),
  );

  const toggle = (id: string) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };

  return (
    <div
      aria-labelledby="employee-picker-title"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[80vh] w-[560px] max-w-full flex-col rounded-md border border-border-default bg-white">
        <div className="border-b border-border-default px-6 py-4">
          <h2 id="employee-picker-title" className="text-xl font-semibold text-text-primary">
            {copy.title}
          </h2>
        </div>

        <div className="px-6 pt-4 pb-2">
          <input
            aria-label={copy.search}
            className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-primary outline-none focus:border-brand-navy placeholder:text-text-secondary"
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.search}
            type="search"
            value={query}
          />
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6">
          {visible.map((employee) => {
            const isSelected = selected.includes(employee.id);
            return (
              <label
                key={employee.id}
                className="flex h-12 cursor-pointer items-center gap-3 border-b border-border-default text-sm text-text-primary last:border-b-0"
              >
                <input
                  checked={isSelected}
                  className="size-4 rounded-sm accent-brand-navy"
                  type="checkbox"
                  onChange={() => toggle(employee.id)}
                />
                <span className="flex-1">{employee.name}</span>
                {isSelected && <span className="text-xs text-text-secondary">{copy.selected}</span>}
              </label>
            );
          })}
        </div>

        <div className="flex justify-end gap-2.5 border-t border-border-default px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-sm border border-border-default bg-white px-4 text-sm font-bold text-text-primary transition-colors hover:bg-surface-selected"
          >
            {copy.cancel}
          </button>
          <button
            type="button"
            onClick={() => onConfirm(selected)}
            className="h-9 rounded-sm bg-brand-navy px-4 text-sm font-bold text-white transition-colors hover:bg-brand-sidebar"
          >
            {copy.confirm(selected.length)}
          </button>
        </div>
      </div>
    </div>
  );
}
