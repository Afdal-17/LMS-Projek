"use client";

import { useState, type ChangeEvent } from "react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { ManagerShell } from "@/components/manager/manager-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";

type CriterionId =
  | "initialCheck"
  | "goodsReceiving"
  | "storage"
  | "inventory"
  | "safety"
  | "accuracy";

const criteria: { id: CriterionId; idLabel: string; enLabel: string }[] = [
  {
    id: "initialCheck",
    idLabel: "Pemeriksaan awal",
    enLabel: "Initial inspection",
  },
  {
    id: "goodsReceiving",
    idLabel: "Penerimaan barang",
    enLabel: "Goods receiving",
  },
  {
    id: "storage",
    idLabel: "Penataan dan penyimpanan",
    enLabel: "Arrangement and storage",
  },
  {
    id: "inventory",
    idLabel: "Pencatatan persediaan",
    enLabel: "Inventory recording",
  },
  {
    id: "safety",
    idLabel: "Keselamatan kerja",
    enLabel: "Workplace safety",
  },
  {
    id: "accuracy",
    idLabel: "Ketepatan pelaksanaan",
    enLabel: "Execution accuracy",
  },
];

const memberNames: Record<string, string> = {
  "budi-santoso": "Budi Santoso",
  "siti-rahmah": "Siti Rahmah",
  "andi-wijaya": "Andi Wijaya",
};

const translations = {
  id: {
    pageTitle: "Evaluasi Praktik",
    back: "Kembali ke Tim Saya",
    jobTitle: "Staf Gudang",
    criterion: "Kriteria",
    note: "Catatan",
    optionalNote: "Catatan (opsional)",
    evidenceHeading: "Bukti dan catatan",
    attachEvidence: "Lampirkan bukti",
    evidenceHint: "Bukti terpilih belum diunggah.",
    saveDraft: "Simpan draf",
    submit: "Kirim evaluasi",
    incomplete: "Pilih nilai untuk semua kriteria sebelum mengirim evaluasi.",
    draftUnavailable:
      "Draf belum tersimpan karena layanan evaluasi belum terhubung.",
    submitUnavailable:
      "Evaluasi belum terkirim karena layanan evaluasi belum terhubung.",
    closeNotice: "Tutup pemberitahuan",
    close: "Tutup",
    scoreLabel: (score: number) => `Nilai ${score}`,
  },
  en: {
    pageTitle: "Practical Evaluation",
    back: "Back to My Team",
    jobTitle: "Warehouse Staff",
    criterion: "Criteria",
    note: "Notes",
    optionalNote: "Notes (optional)",
    evidenceHeading: "Evidence and notes",
    attachEvidence: "Attach evidence",
    evidenceHint: "Selected evidence has not been uploaded.",
    saveDraft: "Save draft",
    submit: "Submit evaluation",
    incomplete: "Select a score for every criterion before submitting.",
    draftUnavailable:
      "The draft was not saved because the evaluation service is not connected yet.",
    submitUnavailable:
      "The evaluation was not submitted because the evaluation service is not connected yet.",
    closeNotice: "Close notification",
    close: "Close",
    scoreLabel: (score: number) => `Score ${score}`,
  },
} as const;

type PracticalEvaluationPageProps = {
  memberId: string;
};

export default function PracticalEvaluationPage({
  memberId,
}: PracticalEvaluationPageProps) {
  const { locale, setLocale } = useEmployeeLocale();
  const [scores, setScores] = useState<Record<string, number>>(() => {
    const initialScores: Record<string, number> = {};

    if (memberId === "budi-santoso") {
      initialScores.initialCheck = 3;
    }

    return initialScores;
  });
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [evidenceName, setEvidenceName] = useState("");
  const [notice, setNotice] = useState("");
  const copy = translations[locale];
  const memberName = memberNames[memberId];

  function handleEvidenceChange(event: ChangeEvent<HTMLInputElement>) {
    setEvidenceName(event.target.files?.[0]?.name ?? "");
  }

  function handleSubmit() {
    if (criteria.some((criterion) => scores[criterion.id] === undefined)) {
      setNotice(copy.incomplete);
      return;
    }

    setNotice(copy.submitUnavailable);
  }

  return (
    <ManagerShell
      activePage="evaluations"
      compactMobile
      locale={locale}
      onLocaleChange={(nextLocale) => {
        setLocale(nextLocale);
        setNotice("");
      }}
      pageTitle={copy.pageTitle}
    >
      <div className="mb-5 flex items-center gap-3 lg:hidden">
        <Link
          aria-label={copy.back}
          className="text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
          href="/manager/team"
        >
          <ArrowLeft aria-hidden="true" className="size-5" />
        </Link>
        <h2 className="text-base font-semibold leading-6 text-text-primary">
          {copy.pageTitle}
        </h2>
      </div>

      <Link
        className="hidden text-sm text-action-link hover:underline lg:inline-flex"
        href="/manager/team"
      >
        {copy.back}
      </Link>

      <div className="mb-5 lg:mt-8">
        <h2 className="text-base font-semibold leading-6 text-text-primary">
          {memberName}
        </h2>
        <p className="mt-1 text-sm leading-5 text-text-secondary">
          {copy.jobTitle}
        </p>
      </div>

      <div className="grid gap-8 pb-28 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6">
        <section aria-label={copy.criterion} className="min-w-0">
          <div className="hidden grid-cols-[minmax(150px,1fr)_repeat(4,40px)_minmax(170px,240px)] items-center gap-3 border-b border-border-default pb-3 text-sm font-medium text-text-primary lg:grid">
            <span>{copy.criterion}</span>
            {[1, 2, 3, 4].map((score) => (
              <span className="text-center" key={score}>
                {score}
              </span>
            ))}
            <span>{copy.note}</span>
          </div>

          <div>
            {criteria.map((criterion) => (
              <div
                className="border-b border-border-default py-3 lg:grid lg:grid-cols-[minmax(150px,1fr)_repeat(4,40px)_minmax(170px,240px)] lg:items-center lg:gap-3"
                key={criterion.id}
              >
                <h3 className="mb-2 text-sm text-text-primary lg:mb-0">
                  {locale === "id" ? criterion.idLabel : criterion.enLabel}
                </h3>

                <div
                  aria-label={
                    locale === "id" ? criterion.idLabel : criterion.enLabel
                  }
                  className="mb-2 grid grid-cols-4 overflow-hidden rounded-sm border border-border-default lg:contents"
                  role="group"
                >
                  {[1, 2, 3, 4].map((score) => (
                    <button
                      aria-label={copy.scoreLabel(score)}
                      aria-pressed={scores[criterion.id] === score}
                      className={`h-9 border-r border-border-default text-sm last:border-r-0 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-action-link lg:h-10 lg:rounded-sm lg:border ${
                        scores[criterion.id] === score
                          ? "bg-brand-navy text-white"
                          : "bg-white text-text-primary hover:bg-[#F9FAFB]"
                      }`}
                      key={score}
                      onClick={() =>
                        setScores((currentScores) => ({
                          ...currentScores,
                          [criterion.id]: score,
                        }))
                      }
                      type="button"
                    >
                      {score}
                    </button>
                  ))}
                </div>

                <input
                  aria-label={`${locale === "id" ? criterion.idLabel : criterion.enLabel} — ${copy.optionalNote}`}
                  className="h-10 w-full rounded-sm border border-border-default px-3 text-sm text-text-primary placeholder:text-text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
                  onChange={(event) =>
                    setNotes((currentNotes) => ({
                      ...currentNotes,
                      [criterion.id]: event.target.value,
                    }))
                  }
                  placeholder={copy.optionalNote}
                  type="text"
                  value={notes[criterion.id] ?? ""}
                />
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="evidence-heading" className="lg:border-l lg:pl-6">
          <h2
            className="mb-4 text-base font-semibold leading-6 text-text-primary"
            id="evidence-heading"
          >
            {copy.evidenceHeading}
          </h2>
          <label className="flex min-h-10 cursor-pointer items-center justify-center rounded-sm border border-border-default px-3 text-sm text-text-primary hover:bg-[#F9FAFB] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-action-link">
            <span>{copy.attachEvidence}</span>
            <input
              accept=".pdf,.png,.jpg,.jpeg"
              className="sr-only"
              onChange={handleEvidenceChange}
              type="file"
            />
          </label>
          <p className="mt-2 text-xs leading-[18px] text-text-secondary">
            {evidenceName || copy.evidenceHint}
          </p>
        </section>
      </div>

      {notice && (
        <div
          aria-live="polite"
          className="fixed bottom-[76px] left-4 right-4 z-30 flex items-center justify-between gap-4 border border-border-default bg-white px-4 py-3 text-sm text-text-secondary lg:bottom-[92px] lg:left-[264px] lg:right-8"
          role="status"
        >
          <span>{notice}</span>
          <button
            aria-label={copy.closeNotice}
            className="shrink-0 text-action-link hover:underline"
            onClick={() => setNotice("")}
            type="button"
          >
            {copy.close}
          </button>
        </div>
      )}

      <footer className="fixed bottom-0 left-0 right-0 z-20 flex items-center justify-end gap-2 border-t border-border-default bg-white px-4 py-4 lg:left-[232px] lg:gap-3 lg:px-8">
        <button
          className="h-12 flex-1 rounded-sm border border-border-default px-4 text-sm text-text-primary hover:bg-[#F9FAFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link lg:flex-none"
          onClick={() => setNotice(copy.draftUnavailable)}
          type="button"
        >
          {copy.saveDraft}
        </button>
        <button
          className="h-12 flex-1 rounded-sm bg-brand-navy px-4 text-sm text-white hover:bg-[#1E3A5F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link lg:flex-none lg:min-w-[156px]"
          onClick={handleSubmit}
          type="button"
        >
          {copy.submit}
        </button>
      </footer>
    </ManagerShell>
  );
}
