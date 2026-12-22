"use client";

import { useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { ChevronDown } from "lucide-react";
import { Toast } from "@/components/ui/toast";

const translations = {
  id: {
    pageTitle: "Asesmen",
    subtitle: "Kelola asesmen, bank soal, hasil, dan remedial.",
    bankSubtitle: "Kumpulan soal untuk asesmen.",
    resultsSubtitle: "Nilai dan percobaan asesmen per karyawan.",
    remedialSubtitle: "Karyawan yang perlu mengulang asesmen.",
    addRemedial: "Tambah remedial",
    remedialTable: {
      name: "Nama",
      assessment: "Asesmen",
      lastScore: "Nilai terakhir",
      retakeDeadline: "Tenggat ulang",
      status: "Status",
      action: "Aksi",
    },
    remedialStatuses: {
      scheduled: "Dijadwalkan",
      unscheduled: "Belum dijadwalkan",
    },
    tabs: {
      assessments: "Asesmen",
      questionBank: "Bank Soal",
      results: "Hasil",
      remedial: "Remedial",
    },
    typeFilter: "Jenis",
    statusFilter: "Status",
    assessmentLabel: "Asesmen",
    periodLabel: "Periode",
    allAssessments: "Semua asesmen",
    allPeriods: "Semua periode",
    addQuestion: "Tambah soal",
    resultsTable: {
      name: "Nama",
      assessment: "Asesmen",
      attempts: "Percobaan",
      score: "Nilai",
      result: "Hasil",
      date: "Tanggal",
    },
    results: {
      pass: "Lulus",
      fail: "Belum lulus",
    },
    bankTable: {
      question: "Pertanyaan",
      type: "Tipe",
      competency: "Kompetensi",
      level: "Tingkat",
      status: "Status",
      action: "Aksi",
    },
    table: {
      title: "Judul",
      type: "Jenis",
      questions: "Jumlah soal",
      passScore: "Nilai kelulusan",
      status: "Status",
      action: "Aksi",
    },
    types: {
      quiz: "Kuis",
      exam: "Ujian",
      competency: "Tes kompetensi",
    },
    statuses: {
      published: "Terbit",
      draft: "Draf",
    },
    edit: "Ubah",
    notice: (action: string) => `Aksi "${action}" belum terhubung ke backend.`,
  },
  en: {
    pageTitle: "Assessments",
    subtitle: "Manage assessments, question banks, results, and remedials.",
    bankSubtitle: "Collection of questions for assessments.",
    resultsSubtitle: "Scores and assessment attempts per employee.",
    remedialSubtitle: "Employees who need to retake the assessment.",
    addRemedial: "Add remedial",
    remedialTable: {
      name: "Name",
      assessment: "Assessment",
      lastScore: "Last score",
      retakeDeadline: "Retake deadline",
      status: "Status",
      action: "Action",
    },
    remedialStatuses: {
      scheduled: "Scheduled",
      unscheduled: "Not scheduled",
    },
    tabs: {
      assessments: "Assessments",
      questionBank: "Question Bank",
      results: "Results",
      remedial: "Remedial",
    },
    typeFilter: "Type",
    statusFilter: "Status",
    assessmentLabel: "Assessment",
    periodLabel: "Period",
    allAssessments: "All assessments",
    allPeriods: "All periods",
    addQuestion: "Add question",
    resultsTable: {
      name: "Name",
      assessment: "Assessment",
      attempts: "Attempts",
      score: "Score",
      result: "Result",
      date: "Date",
    },
    results: {
      pass: "Passed",
      fail: "Not passed",
    },
    bankTable: {
      question: "Question",
      type: "Type",
      competency: "Competency",
      level: "Level",
      status: "Status",
      action: "Action",
    },
    table: {
      title: "Title",
      type: "Type",
      questions: "Questions count",
      passScore: "Pass score",
      status: "Status",
      action: "Action",
    },
    types: {
      quiz: "Quiz",
      exam: "Exam",
      competency: "Competency test",
    },
    statuses: {
      published: "Published",
      draft: "Draft",
    },
    edit: "Edit",
    notice: (action: string) => `Action "${action}" is not connected to backend yet.`,
  },
} as const;

const assessmentsData = [
  { title: "Evaluasi Orientasi Karyawan", type: "Kuis", questions: 20, passScore: 75, status: "Terbit" },
  { title: "Uji Keselamatan Kerja", type: "Ujian", questions: 30, passScore: 80, status: "Terbit" },
  { title: "Evaluasi Pelayanan Pelanggan", type: "Kuis", questions: 15, passScore: 75, status: "Draf" },
  { title: "Uji Pemahaman SOP", type: "Ujian", questions: 25, passScore: 80, status: "Terbit" },
  { title: "Asesmen Kompetensi Dasar", type: "Tes kompetensi", questions: 20, passScore: 70, status: "Draf" },
];

const bankQuestionsData = [
  { question: "Apa langkah pertama saat terjadi kebakaran?", type: "Pilihan ganda", competency: "Keselamatan kerja", level: "Dasar", status: "Aktif" },
  { question: "Bagaimana cara menangani keluhan pelanggan?", type: "Uraian", competency: "Layanan pelanggan", level: "Menengah", status: "Aktif" },
  { question: "Kapan alat pelindung diri harus digunakan?", type: "Pilihan ganda", competency: "Keselamatan kerja", level: "Dasar", status: "Aktif" },
  { question: "Data karyawan boleh dibagikan tanpa izin.", type: "Benar / Salah", competency: "Perlindungan data", level: "Dasar", status: "Draf" },
  { question: "Bagaimana cara memeriksa stok barang?", type: "Uraian", competency: "Pengelolaan persediaan", level: "Menengah", status: "Aktif" },
];

const resultsData = [
  { name: "Ayu Pratiwi", assessment: "Keselamatan Kerja", attempts: 1, score: 88, result: "Lulus", date: "18 Agustus 2026" },
  { name: "Bima Saputra", assessment: "Keselamatan Kerja", attempts: 2, score: 64, result: "Belum lulus", date: "18 Agustus 2026" },
  { name: "Citra Maharani", assessment: "Layanan Pelanggan", attempts: 1, score: 92, result: "Lulus", date: "17 Agustus 2026" },
  { name: "Dimas Nugroho", assessment: "Perlindungan Data", attempts: 1, score: 58, result: "Belum lulus", date: "17 Agustus 2026" },
  { name: "Eka Ramadhani", assessment: "Pengelolaan Persediaan", attempts: 2, score: 81, result: "Lulus", date: "16 Agustus 2026" },
];

const remedialData = [
  { name: "Bima Saputra", assessment: "Keselamatan Kerja", lastScore: 64, deadline: "25 Agustus 2026", status: "Belum dijadwalkan" },
  { name: "Dimas Nugroho", assessment: "Perlindungan Data", lastScore: 58, deadline: "25 Agustus 2026", status: "Dijadwalkan" },
  { name: "Fajar Hidayat", assessment: "Keselamatan Kerja", lastScore: 62, deadline: "26 Agustus 2026", status: "Dijadwalkan" },
  { name: "Gita Permata", assessment: "Layanan Pelanggan", lastScore: 65, deadline: "27 Agustus 2026", status: "Belum dijadwalkan" },
  { name: "Hana Lestari", assessment: "Pengelolaan Persediaan", lastScore: 60, deadline: "28 Agustus 2026", status: "Dijadwalkan" },
];

const resultPeriods = ["18 Agustus 2026", "17 Agustus 2026", "16 Agustus 2026"];

export default function SuperadminAssessmentsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [activeTab, setActiveTab] = useState<"assessments" | "questionBank" | "results" | "remedial">("assessments");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [assessmentFilter, setAssessmentFilter] = useState("");
  const [periodFilter, setPeriodFilter] = useState("");
  const [notice, setNotice] = useState("");

  const filteredAssessments = assessmentsData.filter(
    (item) =>
      (!typeFilter || item.type === typeFilter) &&
      (!statusFilter || item.status === statusFilter),
  );

  const filteredResults = resultsData.filter(
    (item) =>
      (!assessmentFilter || item.assessment === assessmentFilter) &&
      (!periodFilter || item.date === periodFilter),
  );

  const assessmentOptions = [...new Set(resultsData.map((item) => item.assessment))];

  return (
    <SuperadminShell
      activePage="assessments"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <div className="space-y-6">
        <p className="text-sm leading-5 text-text-secondary">
          {activeTab === "questionBank"
            ? copy.bankSubtitle
            : activeTab === "results"
            ? copy.resultsSubtitle
            : activeTab === "remedial"
            ? copy.remedialSubtitle
            : copy.subtitle}
        </p>

        {/* Aksi khusus tab Remedial */}
        {activeTab === "remedial" && (
          <div>
            <button
              type="button"
              onClick={() => setNotice(copy.notice(copy.addRemedial))}
              className="rounded-sm bg-brand-navy px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-sidebar transition-colors"
            >
              {copy.addRemedial}
            </button>
          </div>
        )}

        {/* Aksi/filter di atas tab, sesuai desain */}
        {activeTab === "questionBank" && (
          <div>
            <button
              type="button"
              onClick={() => setNotice(copy.notice(copy.addQuestion))}
              className="rounded-sm bg-brand-navy px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-sidebar transition-colors"
            >
              {copy.addQuestion}
            </button>
          </div>
        )}

        {activeTab === "assessments" && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <select
              aria-label={copy.typeFilter}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
            >
              <option value="">{copy.typeFilter}</option>
              <option value="Kuis">Kuis</option>
              <option value="Ujian">Ujian</option>
              <option value="Tes kompetensi">Tes kompetensi</option>
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
          </div>

          <div className="relative w-full sm:w-64">
            <select
              aria-label={copy.statusFilter}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
            >
              <option value="">{copy.statusFilter}</option>
              <option value="Terbit">Terbit</option>
              <option value="Draf">Draf</option>
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
          </div>

          <FilterTrigger
            fields={[
              { key: "type", label: copy.typeFilter, onChange: setTypeFilter, options: ["Kuis", "Ujian", "Tes kompetensi"], placeholder: copy.typeFilter, value: typeFilter },
              { key: "status", label: copy.statusFilter, onChange: setStatusFilter, options: ["Terbit", "Draf"], placeholder: copy.statusFilter, value: statusFilter },
            ]}
            onReset={() => {
              setTypeFilter("");
              setStatusFilter("");
            }}
          />
        </div>
        )}

        {activeTab === "results" && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div>
              <label
                className="mb-1.5 block text-xs font-medium text-text-secondary"
                htmlFor="assessment-filter"
              >
                {copy.assessmentLabel}
              </label>
              <div className="relative w-full sm:w-64">
                <select
                  aria-label={copy.assessmentLabel}
                  id="assessment-filter"
                  value={assessmentFilter}
                  onChange={(e) => setAssessmentFilter(e.target.value)}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                >
                  <option value="">{copy.allAssessments}</option>
                  {assessmentOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
              </div>
            </div>

            <div>
              <label
                className="mb-1.5 block text-xs font-medium text-text-secondary"
                htmlFor="period-filter"
              >
                {copy.periodLabel}
              </label>
              <div className="relative w-full sm:w-64">
                <select
                  aria-label={copy.periodLabel}
                  id="period-filter"
                  value={periodFilter}
                  onChange={(e) => setPeriodFilter(e.target.value)}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                >
                  <option value="">{copy.allPeriods}</option>
                  {resultPeriods.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
              </div>
            </div>

            <FilterTrigger
              fields={[
                { key: "assessment", label: copy.assessmentLabel, onChange: setAssessmentFilter, options: assessmentOptions, placeholder: copy.allAssessments, value: assessmentFilter },
                { key: "period", label: copy.periodLabel, onChange: setPeriodFilter, options: resultPeriods, placeholder: copy.allPeriods, value: periodFilter },
              ]}
              onReset={() => {
                setAssessmentFilter("");
                setPeriodFilter("");
              }}
            />
          </div>
        )}

        {/* Tabs */}
        <div className="border-b border-border-default">
          <nav aria-label="Tabs" className="flex gap-8">
            {(["assessments", "questionBank", "results", "remedial"] as const).map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveTab(tab);
                    setNotice("");
                  }}
                  className={`relative pb-3 text-sm font-medium transition-colors ${
                    isActive ? "text-text-primary" : "text-text-secondary hover:text-text-primary"
                  }`}
                  type="button"
                >
                  {copy.tabs[tab]}
                  {isActive && (
                    <span aria-hidden="true" className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-navy" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab 1: Asesmen */}
        {activeTab === "assessments" && (
          <div className="overflow-x-auto border-y border-border-default">
            <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
              <colgroup>
                <col className="w-[30%]" />
                <col className="w-[16%]" />
                <col className="w-[16%]" />
                <col className="w-[16%]" />
                <col className="w-[12%]" />
                <col className="w-[10%]" />
              </colgroup>
              <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                <tr>
                  <th className="p-3.5">{copy.table.title}</th>
                  <th className="p-3.5">{copy.table.type}</th>
                  <th className="p-3.5">{copy.table.questions}</th>
                  <th className="p-3.5">{copy.table.passScore}</th>
                  <th className="p-3.5">{copy.table.status}</th>
                  <th className="p-3.5">{copy.table.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {filteredAssessments.map((item) => (
                  <tr key={item.title} className="hover:bg-surface-selected/50">
                    <td className="p-3.5 font-medium text-text-primary">{item.title}</td>
                    <td className="p-3.5 text-text-secondary">{item.type}</td>
                    <td className="p-3.5 text-text-secondary">{item.questions}</td>
                    <td className="p-3.5 text-text-secondary">{item.passScore}</td>
                    <td className="p-3.5">
                      <span className="inline-flex rounded-sm bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                        {item.status}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        onClick={() => setNotice(copy.notice(copy.edit))}
                        className="text-action-link hover:underline"
                      >
                        {copy.edit}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Bank Soal */}
        {activeTab === "questionBank" && (
          <div className="overflow-x-auto border-y border-border-default">
            <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
              <colgroup>
                <col className="w-[32%]" />
                <col className="w-[14%]" />
                <col className="w-[20%]" />
                <col className="w-[13%]" />
                <col className="w-[12%]" />
                <col className="w-[9%]" />
              </colgroup>
              <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                <tr>
                  <th className="p-3.5">{copy.bankTable.question}</th>
                  <th className="p-3.5">{copy.bankTable.type}</th>
                  <th className="p-3.5">{copy.bankTable.competency}</th>
                  <th className="p-3.5">{copy.bankTable.level}</th>
                  <th className="p-3.5">{copy.bankTable.status}</th>
                  <th className="p-3.5">{copy.bankTable.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {bankQuestionsData.map((item) => (
                  <tr key={item.question} className="hover:bg-surface-selected/50">
                    <td className="p-3.5 font-semibold text-text-primary">{item.question}</td>
                    <td className="p-3.5 text-text-secondary">{item.type}</td>
                    <td className="p-3.5 text-text-secondary">{item.competency}</td>
                    <td className="p-3.5 text-text-secondary">{item.level}</td>
                    <td className="p-3.5">
                      <span
                        className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${
                          item.status === "Aktif"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        onClick={() => setNotice(copy.notice(copy.edit))}
                        className="text-action-link hover:underline"
                      >
                        {copy.edit}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Hasil */}
        {activeTab === "results" && (
          <div className="overflow-x-auto border-y border-border-default">
            <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
              <colgroup>
                <col className="w-[18%]" />
                <col className="w-[24%]" />
                <col className="w-[14%]" />
                <col className="w-[10%]" />
                <col className="w-[16%]" />
                <col className="w-[18%]" />
              </colgroup>
              <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                <tr>
                  <th className="p-3.5">{copy.resultsTable.name}</th>
                  <th className="p-3.5">{copy.resultsTable.assessment}</th>
                  <th className="p-3.5">{copy.resultsTable.attempts}</th>
                  <th className="p-3.5">{copy.resultsTable.score}</th>
                  <th className="p-3.5">{copy.resultsTable.result}</th>
                  <th className="p-3.5">{copy.resultsTable.date}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {filteredResults.map((item) => (
                  <tr key={item.name} className="hover:bg-surface-selected/50">
                    <td className="p-3.5 font-semibold text-text-primary">{item.name}</td>
                    <td className="p-3.5 text-text-secondary">{item.assessment}</td>
                    <td className="p-3.5 text-text-secondary">{item.attempts}</td>
                    <td className="p-3.5 text-text-secondary">{item.score}</td>
                    <td className="p-3.5">
                      <span
                        className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${
                          item.result === "Lulus"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        {item.result === "Lulus" ? copy.results.pass : copy.results.fail}
                      </span>
                    </td>
                    <td className="p-3.5 text-text-secondary">{item.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 4: Remedial */}
        {activeTab === "remedial" && (
          <div className="overflow-x-auto border-y border-border-default">
            <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
              <colgroup>
                <col className="w-[17%]" />
                <col className="w-[23%]" />
                <col className="w-[14%]" />
                <col className="w-[17%]" />
                <col className="w-[19%]" />
                <col className="w-[10%]" />
              </colgroup>
              <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                <tr>
                  <th className="p-3.5">{copy.remedialTable.name}</th>
                  <th className="p-3.5">{copy.remedialTable.assessment}</th>
                  <th className="p-3.5">{copy.remedialTable.lastScore}</th>
                  <th className="p-3.5">{copy.remedialTable.retakeDeadline}</th>
                  <th className="p-3.5">{copy.remedialTable.status}</th>
                  <th className="p-3.5">{copy.remedialTable.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {remedialData.map((item) => (
                  <tr key={item.name} className="hover:bg-surface-selected/50">
                    <td className="p-3.5 font-semibold text-text-primary">{item.name}</td>
                    <td className="p-3.5 text-text-secondary">{item.assessment}</td>
                    <td className="p-3.5 text-text-secondary">{item.lastScore}</td>
                    <td className="p-3.5 text-text-secondary">{item.deadline}</td>
                    <td className="p-3.5">
                      <span
                        className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${
                          item.status === "Dijadwalkan"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {item.status === "Dijadwalkan"
                          ? copy.remedialStatuses.scheduled
                          : copy.remedialStatuses.unscheduled}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        onClick={() => setNotice(copy.notice(copy.edit))}
                        className="text-action-link hover:underline"
                      >
                        {copy.edit}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {notice && <Toast message={notice} type="warning" onClose={() => setNotice("")} />}
      </div>
    </SuperadminShell>
  );
}
