"use client";

import { ExternalLink, Play, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { Toast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-error-state";
import { courseService } from "@/lib/courseService";
import { getApiErrorMessage } from "@/lib/api";

interface VideoMaterial {
  id: string;
  lessonId: string;
  title: string;
  courseTitle: string;
  durationSeconds?: number | null;
  thumbnailUrl?: string | null;
  url?: string | null;
  isExternalPlatform?: boolean;
  embedUrl?: string | null;
  lastPositionSeconds?: number;
  isCompleted?: boolean;
}

const translations = {
  id: {
    pageTitle: "Video Tutorial",
    subtitle: "Panduan visual dan materi video dari kursus yang tersedia.",
    loading: "Memuat daftar video...",
    empty: "Belum ada materi video yang tersedia di server.",
    loadFailed: "Gagal memuat materi video.",
    noUrl: "Tautan berkas video belum tersedia untuk materi ini.",
    resumeAt: (sec: number) => `Lanjutkan dari ${Math.floor(sec / 60)}m ${sec % 60}d`,
    closePlayer: "Tutup pemutar",
    openExternal: "Buka di tab baru",
    completedBadge: "Selesai",
  },
  en: {
    pageTitle: "Video Tutorials",
    subtitle: "Visual guides and video materials from available courses.",
    loading: "Loading videos...",
    empty: "No video materials available on the server yet.",
    loadFailed: "Failed to load video materials.",
    noUrl: "Video file link is not available for this material yet.",
    resumeAt: (sec: number) => `Resume from ${Math.floor(sec / 60)}m ${sec % 60}s`,
    closePlayer: "Close player",
    openExternal: "Open in new tab",
    completedBadge: "Completed",
  },
} as const;

function formatDuration(seconds?: number | null): string | null {
  if (!seconds || seconds <= 0) return null;
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function getEmbedInfo(url?: string | null): { embedUrl: string | null; youtubeThumb: string | null; isDirectVideo: boolean } {
  if (!url) return { embedUrl: null, youtubeThumb: null, isDirectVideo: false };

  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/);
  if (ytMatch) {
    return {
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1`,
      youtubeThumb: `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`,
      isDirectVideo: false,
    };
  }

  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) {
    return {
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`,
      youtubeThumb: null,
      isDirectVideo: false,
    };
  }

  const isDirectVideo = /\.(mp4|webm|mov|ogg)(\?.*)?$/i.test(url) || url.includes("/api/v1/materials/");
  return { embedUrl: null, youtubeThumb: null, isDirectVideo };
}

export default function VideoTutorialsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const [videos, setVideos] = useState<VideoMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionNotice, setActionNotice] = useState("");
  const [activeVideo, setActiveVideo] = useState<VideoMaterial | null>(null);
  const lastSavedRef = useRef<number>(0);
  const copy = translations[locale];

  useEffect(() => {
    setLoading(true);
    Promise.all([
      courseService.getCourses({ status: "published", per_page: 50 }),
      courseService.getMyLessonProgress({ per_page: 100 }).catch(() => ({ data: [] })),
    ])
      .then(async ([coursesRes, progressRes]) => {
        const progressMap = new Map<string, number>();
        const completedSet = new Set<string>();
        for (const p of progressRes?.data ?? []) {
          if (p.lesson_id && p.is_completed) {
            completedSet.add(p.lesson_id);
          }
          if (p.lesson_id && !p.is_completed && typeof p.last_position_seconds === "number" && p.last_position_seconds > 0) {
            progressMap.set(p.lesson_id, p.last_position_seconds);
          }
        }

        const list = coursesRes?.data ?? [];
        const courseBatches = await Promise.all(
          list.map(async (course: { id: string; title: string }) => {
            try {
              const lessonsRes = await courseService.getLessons(course.id);
              const lessons = lessonsRes?.data ?? [];
              const lessonBatches = await Promise.all(
                lessons.map(async (lesson: { id: string; title?: string; title_id?: string; content_type?: string; duration_seconds?: number | null }) => {
                  const items: VideoMaterial[] = [];
                  let hasMaterialVideo = false;
                  try {
                    const matsRes = await courseService.getMaterials(lesson.id);
                    for (const m of matsRes?.data ?? []) {
                      const targetUrl = m.external_url || m.download_url || m.file_url || null;
                      const isVideo =
                        Boolean(m.external_url) ||
                        m.mime_type?.startsWith("video/") ||
                        m.material_type === "video" ||
                        /\.(mp4|webm|mov|avi)$/i.test(m.original_name || "");
                      if (isVideo) {
                        hasMaterialVideo = true;
                        const { embedUrl, youtubeThumb, isDirectVideo } = getEmbedInfo(targetUrl);
                        items.push({
                          id: m.id,
                          lessonId: lesson.id,
                          title: m.original_name || m.title || lesson.title || course.title,
                          courseTitle: course.title,
                          durationSeconds: m.duration_seconds ?? lesson.duration_seconds ?? null,
                          thumbnailUrl: m.thumbnail_url || youtubeThumb || null,
                          url: targetUrl,
                          embedUrl,
                          isExternalPlatform: Boolean(m.external_url && !embedUrl && !isDirectVideo),
                          lastPositionSeconds: progressMap.get(lesson.id) ?? 0,
                          isCompleted: completedSet.has(lesson.id),
                        });
                      }
                    }
                  } catch {
                    // ignore material fetch error
                  }
                  if (lesson.content_type === "video" && !hasMaterialVideo) {
                    items.push({
                      id: lesson.id,
                      lessonId: lesson.id,
                      title: lesson.title || lesson.title_id || course.title,
                      courseTitle: course.title,
                      durationSeconds: lesson.duration_seconds ?? null,
                      lastPositionSeconds: progressMap.get(lesson.id) ?? 0,
                      isCompleted: completedSet.has(lesson.id),
                    });
                  }
                  return items;
                })
              );
              return lessonBatches.flat();
            } catch {
              return [] as VideoMaterial[];
            }
          })
        );
        setVideos(courseBatches.flat());
      })
      .catch((err) => {
        setVideos([]);
        setActionNotice(getApiErrorMessage(err, copy.loadFailed));
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const savePosition = (lessonId: string, seconds: number, completed = false) => {
    const rounded = Math.max(0, Math.floor(seconds));
    courseService
      .updateMyLessonProgress(lessonId, {
        last_position_seconds: rounded,
        ...(completed ? { is_completed: true, status: "completed" } : {}),
      })
      .catch(() => {});
    setVideos((prev) =>
      prev.map((v) => (v.lessonId === lessonId ? { ...v, lastPositionSeconds: rounded } : v))
    );
  };

  const handleCardClick = (video: VideoMaterial) => {
    if (!video.url) {
      setActionNotice(copy.noUrl);
      return;
    }
    if (video.isExternalPlatform) {
      window.open(video.url, "_blank", "noopener,noreferrer");
      void courseService.completeLesson(video.lessonId).catch(() => {});
      return;
    }
    lastSavedRef.current = 0;
    setActiveVideo(video);
  };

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

      {loading ? (
        <p className="mt-6 text-sm text-text-secondary">{copy.loading}</p>
      ) : videos.length > 0 ? (
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {videos.map((video) => {
            const durLabel = formatDuration(video.durationSeconds);

            return (
              <li className="min-w-0" key={video.id}>
                <button
                  className="group relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-sm border border-border-default bg-[#142B4A] text-white"
                  onClick={() => handleCardClick(video)}
                  type="button"
                >
                  {video.thumbnailUrl ? (
                    <img
                      src={video.thumbnailUrl}
                      alt={video.title}
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  ) : video.url && !video.embedUrl && !video.isExternalPlatform ? (
                    <video
                      src={`${video.url}#t=1`}
                      preload="metadata"
                      muted
                      playsInline
                      className="h-full w-full object-cover"
                    />
                  ) : null}

                  <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/35">
                    <span className="flex size-10 items-center justify-center rounded-full bg-white text-brand-navy shadow">
                      {video.isExternalPlatform ? (
                        <ExternalLink className="size-4" />
                      ) : (
                        <Play className="ml-0.5 size-4 fill-current" />
                      )}
                    </span>
                  </span>

                  {durLabel && (
                    <span className="absolute bottom-2 right-2 rounded-sm bg-black/75 px-1.5 py-0.5 text-[11px] font-medium text-white">
                      {durLabel}
                    </span>
                  )}
                </button>
                <h2 className="mt-3 text-sm font-semibold leading-5 text-text-primary">{video.title}</h2>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <p className="text-xs text-text-secondary">{video.courseTitle}</p>
                  {video.isCompleted && (
                    <span className="rounded-sm bg-[#DCFCE7] px-1.5 py-0.5 text-[11px] font-medium text-[#15803D]">
                      {copy.completedBadge}
                    </span>
                  )}
                </div>
                {!video.isCompleted && !video.isExternalPlatform && !video.embedUrl && video.lastPositionSeconds && video.lastPositionSeconds > 0 ? (
                  <p className="mt-1 text-xs font-medium text-action-link">
                    {copy.resumeAt(video.lastPositionSeconds)}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-6">
          <EmptyState message={copy.empty} />
        </div>
      )}

      {activeVideo && activeVideo.url && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title}
        >
          <div className="w-full max-w-4xl rounded-sm bg-white p-4 shadow-lg">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="truncate text-base font-semibold text-text-primary">{activeVideo.title}</h3>
                <p className="text-xs text-text-secondary">{activeVideo.courseTitle}</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={activeVideo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-action-link hover:underline"
                >
                  {copy.openExternal}
                </a>
                <button
                  type="button"
                  aria-label={copy.closePlayer}
                  onClick={() => setActiveVideo(null)}
                  className="rounded-sm p-1.5 text-text-secondary hover:bg-surface-selected"
                >
                  <X className="size-5" />
                </button>
              </div>
            </div>

            {activeVideo.embedUrl ? (
              <iframe
                src={activeVideo.embedUrl}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="aspect-video w-full rounded-sm bg-black"
              />
            ) : (
              <video
                controls
                autoPlay
                className="aspect-video w-full rounded-sm bg-black"
                src={activeVideo.url}
                onLoadedMetadata={(e) => {
                  if (activeVideo.lastPositionSeconds && activeVideo.lastPositionSeconds > 0) {
                    e.currentTarget.currentTime = activeVideo.lastPositionSeconds;
                  }
                }}
                onTimeUpdate={(e) => {
                  const nowSec = Math.floor(e.currentTarget.currentTime);
                  if (nowSec - lastSavedRef.current >= 5) {
                    lastSavedRef.current = nowSec;
                    savePosition(activeVideo.lessonId, nowSec);
                  }
                }}
                onPause={(e) => savePosition(activeVideo.lessonId, e.currentTarget.currentTime)}
                onEnded={(e) => savePosition(activeVideo.lessonId, e.currentTarget.currentTime, true)}
              />
            )}
          </div>
        </div>
      )}

      {actionNotice && <Toast message={actionNotice} type="warning" onClose={() => setActionNotice("")} />}
    </EmployeeShell>
  );
}
