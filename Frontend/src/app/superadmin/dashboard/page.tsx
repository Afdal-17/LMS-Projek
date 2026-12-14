import type { Metadata } from "next";
import SuperadminDashboard from "@/components/superadmin/superadmin-dashboard";

export const metadata: Metadata = {
  title: "Dashboard Superadmin | Corporate LMS",
  description: "Ringkasan sistem, organisasi, dan aktivitas platform Corporate LMS.",
};

export default function Page() {
  return <SuperadminDashboard />;
}
