import type { Metadata } from "next";
import LearningManagementPage from "@/components/superadmin/learning-management-page";

export const metadata: Metadata = {
  title: "Manajemen Pembelajaran Superadmin | Corporate LMS",
  description: "Kelola kursus, pelajaran, video, dan materi.",
};

export default function Page() {
  return <LearningManagementPage />;
}
