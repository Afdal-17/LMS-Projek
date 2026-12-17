import type { Metadata } from "next";
import HrProgramsPage from "@/components/hr/hr-programs-page";

export const metadata: Metadata = {
  title: "Program Pembelajaran HR | Corporate LMS",
  description: "Kelola program pelatihan untuk setiap jabatan.",
};

export default function Page() {
  return <HrProgramsPage />;
}
