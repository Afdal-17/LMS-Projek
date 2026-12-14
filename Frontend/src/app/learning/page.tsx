import type { Metadata } from "next";
import LearningPage from "@/components/learning/learning-page";

export const metadata: Metadata = {
  title: "Pembelajaran Saya | Corporate LMS",
  description: "Daftar pembelajaran yang perlu Anda selesaikan.",
};

export default function Page() {
  return <LearningPage />;
}
