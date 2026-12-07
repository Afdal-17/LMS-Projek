"use client";

import {
  Award,
  BookOpen,
  Check,
  ClipboardCheck,
  Clock3,
  FileText,
  History,
  LayoutDashboard,
  LockKeyhole,
  Play,
  ShieldCheck,
  Video,
} from "lucide-react";
import { useState } from "react";

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard, active: true },
  { label: "Pembelajaran Saya", icon: BookOpen },
  { label: "Pustaka SOP", icon: FileText },
  { label: "Asesmen", icon: ClipboardCheck },
  { label: "Kompetensi Saya", icon: ShieldCheck },
  { label: "Sertifikat", icon: Award },
  { label: "Riwayat", icon: History },
];

const tasks = [
  {
    title: "Penyegaran K3 dan keselamatan gudang",
    detail: "Terlambat 3 hari",
    type: "Kursus",
    status: "Terlambat",
    due: "30 Nov 2026",
    action: "Lanjutkan",
    overdue: true,
  },
  {
    title: "Konfirmasi SOP penanganan material",
    detail: "SOP-HSE-014 v3.2",
    type: "SOP",
    status: "Wajib",
    due: "12 Des 2026",
    action: "Baca SOP",
  },
  {
    title: "Asesmen keselamatan kerja dasar",
    detail: "",
    type: "Asesmen",
    status: "Wajib",
    due: "14 Des 2026",
    action: "Mulai asesmen",
  },
  {
    title: "Pengenalan sistem inventori",
    detail: "",
    type: "Kursus",
    status: "Wajib",
    due: "16 Des 2026",
    action: "Mulai kursus",
  },
  {
    title: "Komunikasi efektif di tempat kerja",
    detail: "",
    type: "Kursus",
    status: "Opsional",
    due: "18 Des 2026",
    action: "Lihat kursus",
  },
];

const learningSteps = [
  { title: "Orientasi", status: "Selesai" },
  { title: "Dasar K3", status: "Selesai" },
  { title: "SOP gudang", status: "Saat ini" },
  { title: "Inventori", status: "Terkunci" },
  { title: "Asesmen", status: "Terkunci" },
  { title: "Praktik", status: "Terkunci" },
];

const tutorials = [
  {
    title: "Mengenal area kerja gudang",
    duration: "04:32",
    category: "Orientasi",
    marker: "01",
  },
  {
    title: "Penggunaan alat pelindung diri",
    duration: "06:15",
    category: "Dasar K3",
    marker: "02",
  },
  {
    title: "Alur penanganan material",
    duration: "05:48",
    category: "SOP Gudang",
    marker: "03",
  },
];

function IndonesiaFlag() {
  return (
    <svg aria-hidden="true" className="h-3 w-[18px]" viewBox="0 0 24 16">
      <path d="M0 0h24v8H0z" fill="#CE1126" />
      <path d="M0 8h24v8H0z" fill="#fff" />
    </svg>
  );
}

function UnitedKingdomFlag() {
  return (
    <svg aria-hidden="true" className="h-[10px] w-5" viewBox="0 0 60 30">
      <path d="M0 0h60v30H0z" fill="#012169" />
      <path d="m0 0 60 30M60 0 0 30" stroke="#fff" strokeWidth="6" />
      <path d="m0 0 60 30M60 0 0 30" stroke="#C8102E" strokeWidth="2.5" />
      <path d="M30 0v30M0 15h60" stroke="#fff" strokeWidth="10" />
      <path d="M30 0v30M0 15h60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}

function TutorialThumbnail({ marker }: { marker: string }) {
  return (
    <div className="relative flex h-28 items-center justify-between overflow-hidden border-b border-border-default bg-[#F3F4F6] px-5">
      <div aria-hidden="true" className="space-y-2">
        <div className="h-2 w-16 bg-[#D1D5DB]" />
        <div className="h-2 w-24 bg-[#E5E7EB]" />
        <div className="mt-4 flex gap-2">
          <div className="h-8 w-8 border border-[#D1D5DB] bg-white" />
          <div className="h-8 w-8 border border-[#D1D5DB] bg-white" />
          <div className="h-8 w-8 border border-[#D1D5DB] bg-white" />
        </div>
      </div>
      <span className="font-mono text-5xl font-semibold text-[#D1D5DB]">
        {marker}
      </span>
      <span className="absolute bottom-3 left-3 flex size-8 items-center justify-center rounded-full bg-brand-navy text-white">
        <Play aria-hidden="true" className="ml-0.5 size-3.5 fill-current" />
      </span>
    </div>
  );
}

export default function Dashboard() {
  const [selectedTutorial, setSelectedTutorial] = useState("");
  const [actionNotice, setActionNotice] = useState("");

  return (
    <div className="min-h-screen bg-white lg:flex">
      <aside className="bg-brand-navy text-white lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-[232px] lg:flex-col">
        <div className="flex h-14 items-center px-5">
          <span className="text-base font-semibold">Corporate LMS</span>
        </div>

        <nav
          aria-label="Navigasi utama"
          className="flex gap-1 overflow-x-auto px-2 pb-3 lg:mt-5 lg:flex-col lg:overflow-visible lg:px-2"
        >
          {navigation.map(({ label, icon: Icon, active }) => (
            <a
              aria-current={active ? "page" : undefined}
              aria-disabled={!active}
              className={`flex shrink-0 items-center gap-3 rounded-sm px-3 py-2 text-sm transition-colors ${
                active
                  ? "bg-brand-sidebar text-white"
                  : "text-[#E5E7EB] hover:bg-brand-sidebar"
              }`}
              href={active ? "/dashboard" : "#"}
              key={label}
              onClick={(event) => {
                if (!active) event.preventDefault();
              }}
              tabIndex={active ? 0 : -1}
            >
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              <span>{label}</span>
            </a>
          ))}
        </nav>

        <div className="hidden px-5 pb-8 pt-8 text-sm lg:mt-auto lg:block">
          <p>Rina Wulandari</p>
          <p className="mt-1 text-xs text-[#D6E4F6]">Staf Gudang</p>
        </div>
      </aside>

      <div className="min-w-0 flex-1 lg:ml-[232px]">
        <header className="flex min-h-14 items-center justify-between gap-4 border-b border-border-default px-5 sm:px-8">
          <h1 className="text-xl font-semibold">Dashboard</h1>
          <div className="flex items-center gap-3 sm:gap-5">
            <div aria-label="Bahasa" className="flex items-center gap-3">
              <span
                aria-current="true"
                className="inline-flex items-center gap-1.5 border-b-2 border-brand-navy py-1 text-xs font-medium"
              >
                <IndonesiaFlag />
                ID
              </span>
              <span className="inline-flex items-center gap-1.5 py-1 text-xs text-text-secondary">
                <UnitedKingdomFlag />
                EN
              </span>
            </div>
            <span
              aria-label="Profil Rina Wulandari"
              className="flex size-8 items-center justify-center rounded-full bg-[#F3F4F6] text-xs font-medium text-text-primary"
              role="img"
              title="Profil Rina Wulandari"
            >
              RW
            </span>
            <a
              className="text-sm text-text-primary hover:text-action-link"
              href="/login"
            >
              Keluar
            </a>
          </div>
        </header>

        <div className="grid min-w-0 xl:grid-cols-[minmax(0,1fr)_295px]">
          <main className="min-w-0 px-5 py-6 sm:px-8">
            <section aria-labelledby="tasks-heading">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-semibold" id="tasks-heading">
                  Perlu dikerjakan
                </h2>
                <span className="text-sm text-text-secondary">
                  {tasks.length} tugas
                </span>
              </div>

              <div className="divide-y divide-border-default">
                {tasks.map((task) => (
                  <article
                    className="grid gap-2 py-3.5 md:grid-cols-[minmax(210px,1fr)_80px_108px_106px_116px] md:items-center md:gap-3"
                    key={task.title}
                  >
                    <div className="min-w-0">
                      <h3 className="text-sm font-medium leading-5">
                        {task.title}
                      </h3>
                      {task.detail && (
                        <p className="mt-1 text-xs text-text-secondary">
                          {task.detail}
                        </p>
                      )}
                    </div>
                    <span className="text-sm text-text-secondary">
                      {task.type}
                    </span>
                    <span
                      className={`inline-flex min-w-[92px] justify-center rounded-sm px-2 py-1 text-xs ${
                        task.overdue
                          ? "bg-[#FEE2E2] text-[#B91C1C]"
                          : "bg-[#F3F4F6] text-text-secondary"
                      }`}
                    >
                      {task.status}
                    </span>
                    <span className="text-sm text-text-secondary">
                      {task.due}
                    </span>
                    <button
                      className="justify-self-start text-sm text-action-link hover:underline md:justify-self-end"
                      onClick={() =>
                        setActionNotice(
                          `Aksi "${task.action}" belum terhubung ke layanan LMS.`,
                        )
                      }
                      type="button"
                    >
                      {task.action}
                    </button>
                  </article>
                ))}
              </div>
              {actionNotice && (
                <div
                  aria-live="polite"
                  className="mt-4 flex items-center justify-between gap-4 border border-border-default bg-[#F9FAFB] px-4 py-3 text-sm text-text-secondary"
                  role="status"
                >
                  <span>{actionNotice}</span>
                  <button
                    aria-label="Tutup pemberitahuan"
                    className="shrink-0 text-action-link hover:underline"
                    onClick={() => setActionNotice("")}
                    type="button"
                  >
                    Tutup
                  </button>
                </div>
              )}
            </section>

            <section aria-labelledby="learning-path-heading" className="mt-7">
              <h2 className="text-base font-semibold" id="learning-path-heading">
                Learning path: Staf Gudang Level 1
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                2 dari 6 tahap selesai
              </p>

              <ol className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3 2xl:grid-cols-6">
                {learningSteps.map((step) => {
                  const done = step.status === "Selesai";
                  const current = step.status === "Saat ini";
                  const StepIcon = done ? Check : current ? Play : LockKeyhole;

                  return (
                    <li className="flex min-w-0 items-start gap-3" key={step.title}>
                      <span
                        className={`flex size-8 shrink-0 items-center justify-center rounded-sm ${
                          done
                            ? "bg-[#DCFCE7] text-[#15803D]"
                            : current
                              ? "bg-surface-selected text-brand-navy"
                              : "bg-[#F3F4F6] text-[#9CA3AF]"
                        }`}
                      >
                        <StepIcon
                          aria-hidden="true"
                          className={`size-4 ${current ? "fill-current" : ""}`}
                        />
                      </span>
                      <span className="min-w-0">
                        <span
                          className={`block truncate text-sm ${
                            done
                              ? "text-[#15803D]"
                              : current
                                ? "text-text-primary"
                                : "text-[#9CA3AF]"
                          }`}
                        >
                          {step.title}
                        </span>
                        <span className="mt-1 block text-xs text-text-secondary">
                          {step.status}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </section>

            <section aria-labelledby="tutorials-heading" className="mt-8">
              <div className="mb-3 flex items-center gap-2">
                <Video aria-hidden="true" className="size-4 text-brand-navy" />
                <h2 className="text-base font-semibold" id="tutorials-heading">
                  Video tutorial
                </h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                {tutorials.map((tutorial) => (
                  <article
                    className="overflow-hidden border border-border-default"
                    key={tutorial.title}
                  >
                    <TutorialThumbnail marker={tutorial.marker} />
                    <div className="p-3">
                      <p className="text-xs text-text-secondary">
                        {tutorial.category}
                      </p>
                      <h3 className="mt-1 min-h-10 text-sm font-medium leading-5">
                        {tutorial.title}
                      </h3>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs text-text-secondary">
                          <Clock3 aria-hidden="true" className="size-3.5" />
                          {tutorial.duration}
                        </span>
                        <button
                          className="text-sm font-medium text-action-link hover:underline"
                          onClick={() =>
                            setSelectedTutorial(
                              `Video “${tutorial.title}” belum disambungkan.`,
                            )
                          }
                          type="button"
                        >
                          Putar
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              {selectedTutorial && (
                <div
                  aria-live="polite"
                  className="mt-4 flex items-center justify-between gap-4 border border-border-default bg-[#F9FAFB] px-4 py-3 text-sm text-text-secondary"
                  role="status"
                >
                  <span>{selectedTutorial}</span>
                  <button
                    aria-label="Tutup pemberitahuan"
                    className="shrink-0 text-action-link hover:underline"
                    onClick={() => setSelectedTutorial("")}
                    type="button"
                  >
                    Tutup
                  </button>
                </div>
              )}
            </section>
          </main>

          <aside className="border-t border-border-default px-5 py-6 sm:px-8 xl:border-l xl:border-t-0">
            <section aria-labelledby="competencies-heading">
              <h2
                className="text-base font-semibold"
                id="competencies-heading"
              >
                Status kompetensi
              </h2>
              <dl className="mt-5 space-y-5">
                <div>
                  <dt className="text-xs text-text-secondary">Kursus wajib</dt>
                  <dd className="mt-1 text-sm font-semibold">7 dari 9</dd>
                </div>
                <div>
                  <dt className="text-xs text-text-secondary">
                    Konfirmasi SOP
                  </dt>
                  <dd className="mt-1 text-sm font-semibold">4 dari 5</dd>
                </div>
                <div>
                  <dt className="text-xs text-text-secondary">Asesmen</dt>
                  <dd className="mt-1 text-sm font-semibold">3 dari 4 lulus</dd>
                </div>
                <div>
                  <dt className="text-xs text-text-secondary">
                    Evaluasi praktik
                  </dt>
                  <dd className="mt-1 text-sm font-semibold">
                    Belum dijadwalkan
                  </dd>
                </div>
              </dl>
            </section>

            <section
              aria-labelledby="certificates-heading"
              className="mt-6 border-t border-border-default pt-6"
            >
              <h2
                className="text-base font-semibold"
                id="certificates-heading"
              >
                Sertifikat segera berakhir
              </h2>
              <h3 className="mt-5 text-sm font-semibold">K3 Gudang</h3>
              <p className="mt-2 text-sm text-text-secondary">
                Berakhir 20 Des 2026
              </p>
              <button
                className="mt-4 text-sm text-action-link hover:underline"
                onClick={() =>
                  setActionNotice(
                    "Perpanjangan sertifikat belum terhubung ke layanan LMS.",
                  )
                }
                type="button"
              >
                Perpanjang
              </button>
            </section>

          </aside>
        </div>
      </div>
    </div>
  );
}
