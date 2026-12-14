import type { Metadata } from "next";
import OptionalLearningPage from "@/components/learning/optional-learning-page";

export const metadata: Metadata = {
  title: "Pembelajaran Opsional | Corporate LMS",
  description: "Pelatihan tambahan untuk pengembangan Anda.",
};

export default function Page() {
  return <OptionalLearningPage />;
}
