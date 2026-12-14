"use client";

import { Play } from "lucide-react";
import { useState } from "react";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";

const videoLibrary = {
  id: [
    {
      title: "Mengenal Sistem LMS",
      titleEn: "Getting to Know the LMS",
      duration: "04:30",
      category: "lms",
      progress: 42,
      thumbnail: "lms",
    },
    {
      title: "Cara Mengikuti Pelatihan",
      titleEn: "How to Take a Course",
      duration: "06:15",
      category: "training",
      progress: 0,
      thumbnail: "training",
    },
    {
      title: "Cara Mengakses SOP",
      titleEn: "How to Access SOPs",
      duration: "03:45",
      category: "sop",
      progress: 0,
      thumbnail: "sop",
    },
    {
      title: "Panduan Asesmen Online",
      titleEn: "Online Assessment Guide",
      duration: "05:20",
      category: "assessment",
      progress: 0,
      thumbnail: "assessment",
    },
  ],
  en: [
    {
      title: "Mengenal Sistem LMS",
      titleEn: "Getting to Know the LMS",
      duration: "04:30",
      category: "lms",
      progress: 42,
      thumbnail: "lms",
    },
    {
      title: "Cara Mengikuti Pelatihan",
      titleEn: "How to Take a Course",
      duration: "06:15",
      category: "training",
      progress: 0,
      thumbnail: "training",
    },
    {
      title: "Cara Mengakses SOP",
      titleEn: "How to Access SOPs",
      duration: "03:45",
      category: "sop",
      progress: 0,
      thumbnail: "sop",
    },
    {
      title: "Panduan Asesmen Online",
      titleEn: "Online Assessment Guide",
      duration: "05:20",
      category: "assessment",
      progress: 0,
      thumbnail: "assessment",
    },
  ],
} as const;

type VideoCategory =
  | "all"
  | (typeof videoLibrary.id)[number]["category"];
type ThumbnailKind = (typeof videoLibrary.id)[number]["thumbnail"];

const translations = {
  id: {
    pageTitle: "Video Tutorial",
    subtitle: "Panduan visual untuk menggunakan sistem dan prosedur kerja.",
    category: "Kategori",
    allCategories: "Semua kategori",
    categories: {
      lms: "Sistem LMS",
      training: "Pelatihan",
      sop: "SOP",
      assessment: "Asesmen",
    },
    progress: (title: string, value: number) =>
      `Progres menonton ${title}: ${value}%`,
    play: (title: string) => `Putar ${title}`,
    unavailable: (title: string) =>
      `Video "${title}" belum terhubung ke layanan LMS.`,
    closeNotice: "Tutup pemberitahuan",
    close: "Tutup",
    empty: "Tidak ada video untuk kategori ini.",
  },
  en: {
    pageTitle: "Video Tutorials",
    subtitle: "Visual guides for using the system and work procedures.",
    category: "Category",
    allCategories: "All categories",
    categories: {
      lms: "LMS",
      training: "Training",
      sop: "SOP",
      assessment: "Assessment",
    },
    progress: (title: string, value: number) =>
      `Watch progress for ${title}: ${value}%`,
    play: (title: string) => `Play ${title}`,
    unavailable: (title: string) =>
      `"${title}" is not connected to the LMS yet.`,
    closeNotice: "Close notification",
    close: "Close",
    empty: "There are no videos in this category.",
  },
} as const;

function VideoThumbnail({ kind }: { kind: ThumbnailKind }) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-sm border border-border-default">
      <svg
        aria-hidden="true"
        className="h-full w-full"
        fill="none"
        viewBox="0 0 320 180"
      >
        {kind === "lms" && (
          <>
            <path d="M0 0h320v180H0z" fill="#6CC1F2" />
            <path d="M75 26h168v112H75z" fill="#142B4A" />
            <path d="M81 32h156v94H81z" fill="#F8FAFC" />
            <path d="M139 138h40v10h-40z" fill="#142B4A" />
            <path d="M120 148h78v7h-78z" fill="#1E3A5F" />
            <path d="M95 44h44v8H95zM95 58h57v5H95z" fill="#2563EB" />
            <path d="M96 76h52v36H96z" fill="#EAF1FC" />
            <path d="M158 44h67v28h-67z" fill="#DCFCE7" />
            <path d="M166 52h48v5h-48zM166 62h33v4h-33z" fill="#15803D" />
            <circle cx="185" cy="93" r="18" fill="#FEE2E2" />
            <path d="M179 83v20l16-10-16-10Z" fill="#B91C1C" />
            <path d="M49 121h24v34H49z" fill="#1E3A5F" />
            <path d="M54 126h14v22H54z" fill="#DCFCE7" />
            <path d="M255 94h15v50h-15z" fill="#15803D" />
            <path d="M248 94h29l-15-28-14 28Z" fill="#DCFCE7" />
            <circle cx="53" cy="57" r="12" fill="#FBBF24" />
            <path d="M53 38v-6m0 50v-6m19-19h-6m-20 0h-6" stroke="#F59E0B" strokeWidth="3" />
          </>
        )}
        {kind === "training" && (
          <>
            <path d="M0 0h320v180H0z" fill="#E5E7EB" />
            <path d="M0 0h320v103H0z" fill="#F3F4F6" />
            <path d="M20 14h72v75H20zM101 14h78v75h-78z" fill="#D6E4F6" />
            <path d="M28 22h56v57H28zM109 22h62v57h-62z" fill="#B8CEE9" />
            <path d="M190 0v103m57-103v103" stroke="#fff" strokeWidth="5" />
            <path d="M0 105h320v75H0z" fill="#8B6547" />
            <path d="M72 92h180v39H72z" fill="#A87955" />
            <path d="M96 89c0-22 12-36 29-36s27 14 27 36v10H96V89Z" fill="#1E3A5F" />
            <circle cx="125" cy="44" r="14" fill="#C98D65" />
            <path d="M169 95c0-19 11-31 25-31s25 12 25 31v10h-50V95Z" fill="#64748B" />
            <circle cx="194" cy="53" r="13" fill="#D7A27D" />
            <path d="M230 99c0-18 10-29 23-29s23 11 23 29v8h-46v-8Z" fill="#B91C1C" />
            <circle cx="253" cy="61" r="12" fill="#E0B08D" />
            <path d="M127 100h33m-42 14h112" stroke="#F3F4F6" strokeWidth="4" />
            <path d="M18 98h20v48H18z" fill="#15803D" />
            <path d="M9 99h37L28 63 9 99Z" fill="#DCFCE7" />
          </>
        )}
        {kind === "sop" && (
          <>
            <path d="M0 0h320v180H0z" fill="#F8FAFC" />
            <path d="M40 23h154v112H40z" fill="#142B4A" />
            <path d="M46 29h142v96H46z" fill="#fff" />
            <path d="M88 135h58v9H88zM73 144h88v7H73z" fill="#1E3A5F" />
            <path d="M58 42h56v30H58z" fill="#EAF1FC" />
            <path d="M65 48h36v6H65zm0 11h28v4H65z" fill="#2563EB" />
            <path d="M122 42h54v30h-54z" fill="#DCFCE7" />
            <path d="M129 50h39v5h-39zm0 10h29v4h-29z" fill="#15803D" />
            <path d="M58 81h118v34H58z" fill="#F3F4F6" />
            <path d="M66 89h92v4H66zm0 9h75v4H66zm0 9h84v4H66z" fill="#9CA3AF" />
            <path d="M211 115h45V58h-45z" fill="#FBBF24" />
            <path d="M218 65h31v7h-31zm0 13h31v7h-31zm0 13h22v7h-22z" fill="#fff" />
            <path d="M263 124h38V84h-38z" fill="#B8CEE9" />
            <path d="M271 91h22v5h-22zm0 10h17v4h-17z" fill="#142B4A" />
            <circle cx="230" cy="148" r="14" fill="#D6E4F6" />
            <path d="M210 180c0-17 8-25 20-25s20 8 20 25h-40Z" fill="#2563EB" />
          </>
        )}
        {kind === "assessment" && (
          <>
            <path d="M0 0h320v180H0z" fill="#253238" />
            <path d="M0 0h320v116H0z" fill="#303B46" />
            <path d="m20 25 17 10-10 13m28-27 6 14-12 9m56-20-10 11 13 11m44-20-14 6 6 13m54-24 13 10-8 12m37-15-9 13" stroke="#F8FAFC" strokeWidth="2" />
            <path d="M41 83h47m-24-20v40m29-25h42m-21-19v38m78-23h40" stroke="#D6E4F6" strokeWidth="2" />
            <path d="M72 120h177l28 47H44l28-47Z" fill="#111827" />
            <path d="M90 124h141l17 32H72l18-32Z" fill="#4B5563" />
            <path d="M100 133h119v18H100z" fill="#1E3A5F" />
            <path d="M112 139h89v5h-89z" fill="#D6E4F6" />
            <circle cx="270" cy="37" r="17" fill="#C98D65" />
            <path d="M243 102c0-29 11-48 28-48s28 19 28 48v20h-56v-20Z" fill="#B91C1C" />
            <path d="M252 26c2-17 30-20 38-3l-9-3-18 9-11-3Z" fill="#111827" />
          </>
        )}
      </svg>
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex size-10 items-center justify-center rounded-full bg-brand-navy text-white">
          <Play aria-hidden="true" className="ml-0.5 size-4 fill-current" />
        </span>
      </span>
    </div>
  );
}

export default function VideoTutorialsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const [category, setCategory] = useState<VideoCategory>("all");
  const [actionNotice, setActionNotice] = useState("");
  const copy = translations[locale];
  const videos = videoLibrary[locale].filter(
    (video) => category === "all" || video.category === category,
  );

  function handleCategoryChange(value: string) {
    switch (value) {
      case "lms":
      case "training":
      case "sop":
      case "assessment":
        setCategory(value);
        break;
      default:
        setCategory("all");
    }
  }

  return (
    <EmployeeShell
      activePage="videos"
      locale={locale}
      onLocaleChange={(nextLocale) => {
        setLocale(nextLocale);
        setActionNotice("");
      }}
      pageTitle={copy.pageTitle}
    >
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      <label className="mt-6 inline-flex">
        <span className="sr-only">{copy.category}</span>
        <select
          aria-label={copy.category}
          className="h-9 min-w-[152px] rounded-sm border-0 bg-[#F3F4F6] px-3 text-sm text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
          onChange={(event) => handleCategoryChange(event.target.value)}
          value={category}
        >
          <option value="all">{copy.category}</option>
          <option value="lms">{copy.categories.lms}</option>
          <option value="training">{copy.categories.training}</option>
          <option value="sop">{copy.categories.sop}</option>
          <option value="assessment">{copy.categories.assessment}</option>
        </select>
      </label>

      {videos.length > 0 ? (
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {videos.map((video) => {
            const title = locale === "id" ? video.title : video.titleEn;

            return (
              <li className="min-w-0" key={video.category}>
                <button
                  aria-label={copy.play(title)}
                  className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
                  onClick={() => setActionNotice(copy.unavailable(title))}
                  type="button"
                >
                  <VideoThumbnail kind={video.thumbnail} />
                </button>
                <h2 className="mt-3 text-sm font-semibold leading-5 text-text-primary">
                  {title}
                </h2>
                <p className="mt-1 text-xs leading-[18px] text-text-secondary">
                  {locale === "id" ? "Durasi" : "Duration"} {video.duration}
                </p>
                <div
                  aria-label={copy.progress(title, video.progress)}
                  aria-valuemax={100}
                  aria-valuemin={0}
                  aria-valuenow={video.progress}
                  className="mt-3 h-1 w-full overflow-hidden bg-[#E5E7EB]"
                  role="progressbar"
                >
                  <span
                    aria-hidden="true"
                    className="block h-full bg-brand-navy"
                    style={{ width: `${video.progress}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-6 text-sm text-text-secondary">{copy.empty}</p>
      )}

      {actionNotice && (
        <div
          aria-live="polite"
          className="mt-4 flex items-center justify-between gap-4 border border-border-default bg-[#F9FAFB] px-4 py-3 text-sm text-text-secondary"
          role="status"
        >
          <span>{actionNotice}</span>
          <button
            aria-label={copy.closeNotice}
            className="shrink-0 text-action-link hover:underline"
            onClick={() => setActionNotice("")}
            type="button"
          >
            {copy.close}
          </button>
        </div>
      )}
    </EmployeeShell>
  );
}
