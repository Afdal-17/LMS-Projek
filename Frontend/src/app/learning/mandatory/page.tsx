import type { Metadata } from "next";
import MandatoryLearningPage from "@/components/learning/mandatory-learning-page";

export const metadata: Metadata = {
  title: "Pembelajaran Wajib | Corporate LMS",
  description: "Daftar pelatihan wajib yang harus Anda selesaikan.",
};

export default function Page() {
  return <MandatoryLearningPage />;
}
