"use client";

import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

export type EmployeeLocale = "id" | "en";

type EmployeeLocaleContextValue = {
  locale: EmployeeLocale;
  setLocale: Dispatch<SetStateAction<EmployeeLocale>>;
};

const EmployeeLocaleContext = createContext<EmployeeLocaleContextValue | null>(
  null,
);

export function EmployeeLocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<EmployeeLocale>("id");

  return (
    <EmployeeLocaleContext.Provider value={{ locale, setLocale }}>
      {children}
    </EmployeeLocaleContext.Provider>
  );
}

export function useEmployeeLocale() {
  const context = useContext(EmployeeLocaleContext);

  if (!context) {
    throw new Error(
      "useEmployeeLocale must be used within EmployeeLocaleProvider.",
    );
  }

  return context;
}
