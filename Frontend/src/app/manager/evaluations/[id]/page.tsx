import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import PracticalEvaluationPage from "@/components/manager/practical-evaluation-page";
import { ErrorState } from "@/components/ui/empty-error-state";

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
    return (
      <div className="mx-auto max-w-xl p-8">
        <ErrorState message={`Anggota tim dengan ID "${id}" tidak ditemukan.`} />
        <div className="mt-4 text-center">
          <Link
            className="text-sm font-semibold text-action-link hover:underline"
            href="/manager/team"
          >
            ← Kembali ke daftar tim
          </Link>
        </div>
      </div>
    );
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
