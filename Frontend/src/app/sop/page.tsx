import type { Metadata } from "next";
import SopLibraryPage from "@/components/sop/sop-library-page";

export const metadata: Metadata = {
  title: "Pustaka SOP | Corporate LMS",
  description: "Temukan prosedur operasional standar perusahaan.",
};

export default function Page() {
  return <SopLibraryPage />;
}
