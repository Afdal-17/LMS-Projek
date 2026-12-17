import type { Metadata } from "next";
import HrEmployeesPage from "@/components/hr/hr-employees-page";

export const metadata: Metadata = {
  title: "Karyawan HR | Corporate LMS",
  description: "Data karyawan hasil sinkronisasi HRIS.",
};

export default function Page() {
  return <HrEmployeesPage />;
}
