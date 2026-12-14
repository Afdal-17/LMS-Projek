import type { Metadata } from "next";
import RecommendationsPage from "@/components/manager/recommendations-page";

export const metadata: Metadata = {
  title: "Rekomendasi | Corporate LMS",
  description: "Rekomendasi pengembangan dari hasil evaluasi tim.",
};

export default function Page() {
  return <RecommendationsPage />;
}
