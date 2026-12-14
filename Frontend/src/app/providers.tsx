"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { EmployeeLocaleProvider } from "@/lib/employee-locale";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <EmployeeLocaleProvider>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </EmployeeLocaleProvider>
  );
}
