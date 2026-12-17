import type { Metadata } from "next";
import HrAssignmentsPage from "@/components/hr/hr-assignments-page";

export const metadata: Metadata = {
  title: "Penugasan Pelatihan HR | Corporate LMS",
  description: "Tugaskan pelatihan ke karyawan dan pantau tenggatnya.",
};

export default function Page() {
  return <HrAssignmentsPage />;
}
