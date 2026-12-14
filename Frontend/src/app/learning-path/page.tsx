import type { Metadata } from "next";
import LearningPathPage from "@/components/learning-path/learning-path-page";

export const metadata: Metadata = {
  title: "Jalur Belajar | Corporate LMS",
  description: "Urutan belajar yang disusun untuk posisi Anda.",
};

export default function Page() {
  return <LearningPathPage />;
}
