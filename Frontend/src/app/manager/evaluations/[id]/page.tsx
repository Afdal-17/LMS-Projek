import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PracticalEvaluationPage from "@/components/manager/practical-evaluation-page";

export const metadata: Metadata = {
  title: "Evaluasi Praktik | Corporate LMS",
  description: "Evaluasi praktik kerja anggota tim.",
};

const availableMemberIds = ["budi-santoso", "siti-rahmah", "andi-wijaya"];

async function EvaluationContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!availableMemberIds.includes(id)) {
    notFound();
  }

  return <PracticalEvaluationPage memberId={id} />;
}

export default function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <EvaluationContent params={params} />
    </Suspense>
  );
}
