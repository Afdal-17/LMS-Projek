"use client";

import { Globe2 } from "lucide-react";
import type { EmployeeLocale } from "@/lib/employee-locale";

type LanguageSwitcherProps = {
  ariaLabel: string;
  className?: string;
  locale: EmployeeLocale;
  onLocaleChange: (locale: EmployeeLocale) => void;
  showGlobe?: boolean;
};

function LanguageFlag({ locale }: { locale: EmployeeLocale }) {
  if (locale === "id") {
    return (
      <svg
        aria-hidden="true"
        className="h-3 w-[18px] shrink-0"
        viewBox="0 0 24 16"
      >
        <path d="M0 0h24v8H0z" fill="#CE1126" />
        <path d="M0 8h24v8H0z" fill="#fff" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      className="h-[10px] w-5 shrink-0"
      viewBox="0 0 60 30"
    >
      <path d="M0 0h60v30H0z" fill="#012169" />
      <path d="m0 0 60 30M60 0 0 30" stroke="#fff" strokeWidth="6" />
      <path d="m0 0 60 30M60 0 0 30" stroke="#C8102E" strokeWidth="2.5" />
      <path d="M30 0v30M0 15h60" stroke="#fff" strokeWidth="10" />
      <path d="M30 0v30M0 15h60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}

export function LanguageSwitcher({
  ariaLabel,
  className,
  locale,
  onLocaleChange,
  showGlobe = false,
}: LanguageSwitcherProps) {
  return (
    <div
      aria-label={ariaLabel}
      className={`flex items-center ${className ?? ""}`}
      role="group"
    >
      {showGlobe && (
        <Globe2
          aria-hidden="true"
          className="mr-2 size-4 text-text-secondary"
        />
      )}
      <div className="relative inline-flex items-center">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 z-0 h-0.5 w-11 bg-brand-navy transition-transform duration-300 ease-in-out motion-reduce:transition-none"
          style={{
            transform: locale === "en" ? "translateX(100%)" : "translateX(0)",
          }}
        />
        {(["id", "en"] as const).map((option) => (
          <button
            aria-pressed={locale === option}
            className={`relative z-10 inline-flex h-8 w-11 items-center justify-center gap-1.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link ${
              locale === option
                ? "text-text-primary"
                : "text-text-secondary hover:text-text-primary"
            }`}
            key={option}
            onClick={() => onLocaleChange(option)}
            type="button"
          >
            <LanguageFlag locale={option} />
            <span>{option.toUpperCase()}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
