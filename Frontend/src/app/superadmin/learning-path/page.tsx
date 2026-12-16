import type { Metadata } from "next";
import SuperadminLearningPathPage from "@/components/superadmin/learning-path-page";

export const metadata: Metadata = {
  title: "Jalur Belajar Superadmin | Corporate LMS",
  description: "Atur jalur belajar, jenis wajib atau opsional, dan aturan penugasan.",
};

export default function Page() {
  return <SuperadminLearningPathPage />;
}
