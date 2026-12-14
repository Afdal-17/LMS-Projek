import type { Metadata } from "next";
import ManagerTeamPage from "@/components/manager/manager-team-page";

export const metadata: Metadata = {
  title: "Tim Saya | Corporate LMS",
  description: "Pantau progres dan evaluasi anggota tim Anda.",
};

export default function Page() {
  return <ManagerTeamPage />;
}
