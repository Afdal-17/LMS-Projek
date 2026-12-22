"use client";

import { useState } from "react";
import { FilterPanel, type FilterField } from "./filter-panel";

type TriggerField = FilterField & {
  value: string;
  onChange: (value: string) => void;
};

type FilterTriggerProps = {
  fields: TriggerField[];
  onReset: () => void;
  className?: string;
};

export function FilterTrigger({ fields, onReset, className }: FilterTriggerProps) {
  const [open, setOpen] = useState(false);

  const values: Record<string, string> = {};
  const setters = new Map<string, (value: string) => void>();
  for (const field of fields) {
    values[field.key] = field.value;
    setters.set(field.key, field.onChange);
  }

  return (
    <div className={`relative ${className ?? ""}`}>
      <button
        aria-expanded={open}
        className="h-10 rounded-sm border border-border-default bg-white px-4 text-sm font-medium text-text-primary transition-colors hover:bg-surface-selected focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
        onClick={() => setOpen((value) => !value)}
        type="button"
      >
        Filter
      </button>
      {open && (
        <>
          <div
            aria-hidden="true"
            className="fixed inset-0 z-20"
            onClick={() => setOpen(false)}
          />
          <div className="absolute left-0 top-full z-30 mt-2">
            <FilterPanel
              fields={fields}
              onChange={(key, value) => setters.get(key)?.(value)}
              onApply={() => setOpen(false)}
              onReset={onReset}
              values={values}
            />
          </div>
        </>
      )}
    </div>
  );
}
