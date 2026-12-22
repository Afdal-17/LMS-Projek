"use client";

import { ChevronDown } from "lucide-react";
import { useEmployeeLocale } from "@/lib/employee-locale";

const translations = {
  id: {
    title: "Saring",
    reset: "Atur ulang",
    apply: "Terapkan",
  },
  en: {
    title: "Filter",
    reset: "Reset",
    apply: "Apply",
  },
} as const;

export type FilterOption = string | { value: string; label: string };

export type FilterField = {
  key: string;
  label: string;
  placeholder: string;
  options: FilterOption[];
};

type FilterPanelProps = {
  fields: FilterField[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  onReset: () => void;
  onApply: () => void;
};

export function FilterPanel({ fields, values, onChange, onReset, onApply }: FilterPanelProps) {
  const { locale } = useEmployeeLocale();
  const copy = translations[locale];

  return (
    <div className="w-80 rounded-md border border-border-default bg-white">
      <div className="border-b border-border-default px-6 py-4">
        <h2 className="text-xl font-semibold text-text-primary">{copy.title}</h2>
      </div>

      <div className="space-y-4 px-6 py-5">
        {fields.map((field) => (
          <div key={field.key}>
            <label className="block text-sm font-bold text-text-primary" htmlFor={`filter-${field.key}`}>
              {field.label}
            </label>
            <div className="relative mt-1.5">
              <select
                id={`filter-${field.key}`}
                className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-9 text-sm text-text-primary outline-none focus:border-brand-navy"
                onChange={(e) => onChange(field.key, e.target.value)}
                value={values[field.key] ?? ""}
              >
                <option value="">{field.placeholder}</option>
                {field.options.map((option) => {
                  const value = typeof option === "string" ? option : option.value;
                  const label = typeof option === "string" ? option : option.label;
                  return (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  );
                })}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end gap-2.5 border-t border-border-default px-6 py-4">
        <button
          type="button"
          onClick={onReset}
          className="h-9 rounded-sm border border-border-default bg-white px-4 text-sm font-bold text-text-primary transition-colors hover:bg-surface-selected"
        >
          {copy.reset}
        </button>
        <button
          type="button"
          onClick={onApply}
          className="h-9 rounded-sm bg-brand-navy px-4 text-sm font-bold text-white transition-colors hover:bg-brand-sidebar"
        >
          {copy.apply}
        </button>
      </div>
    </div>
  );
}
