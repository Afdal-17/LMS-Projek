"use client";

import { useState, useEffect, useMemo } from "react";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { ViewerSopModal } from "@/components/ui/viewer-sop-modal";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { sopService, type SopItem } from "@/lib/sopService";
import { getApiErrorMessage } from "@/lib/api";

const translations = {
  id: {
    pageTitle: "Pustaka SOP",
    subtitle: "Temukan prosedur operasional standar perusahaan.",
    department: "Kategori",
    allDepartments: "Semua kategori",
    riskLevel: "Tingkat Risiko",
    allRisks: "Semua risiko",
    code: "Kode",
    title: "Judul",
    version: "Versi",
    effective: "Berlaku",
    status: "Status",
    action: "Aksi",
    view: "Lihat",
    loading: "Memuat daftar SOP...",
    loadFailed: "Gagal memuat daftar SOP dari server.",
    ackSuccess: "SOP berhasil dikonfirmasi telah dibaca.",
    ackFailed: "Gagal mengonfirmasi SOP.",
    downloadFailed: "Berkas PDF SOP belum tersedia di server.",
    shownCount: (count: number) => `Menampilkan ${count} SOP`,
    noResults: "Tidak ada SOP yang sesuai dengan filter.",
    statusLabels: {
      active: "Terbit",
      draft: "Draf",
      archived: "Arsip",
    } as Record<string, string>,
  },
  en: {
    pageTitle: "SOP Library",
    subtitle: "Find the company's standard operating procedures.",
    department: "Category",
    allDepartments: "All categories",
    riskLevel: "Risk Level",
    allRisks: "All risk levels",
    code: "Code",
    title: "Title",
    version: "Version",
    effective: "Effective",
    status: "Status",
    action: "Action",
    view: "View",
    loading: "Loading SOPs...",
    loadFailed: "Failed to load SOPs from server.",
    ackSuccess: "SOP acknowledged successfully.",
    ackFailed: "Failed to acknowledge SOP.",
    downloadFailed: "SOP PDF file is not available on the server.",
    shownCount: (count: number) => `Showing ${count} SOPs`,
    noResults: "No SOPs match the selected filters.",
    statusLabels: {
      active: "Published",
      draft: "Draft",
      archived: "Archived",
    } as Record<string, string>,
  },
} as const;

export default function SopLibraryPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const [categoryCode, setCategoryCode] = useState<string>("all");
  const [riskLevel, setRiskLevel] = useState<string>("all");
  const [sops, setSops] = useState<SopItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewing, setViewing] = useState<SopItem | null>(null);
  const [viewingVersionId, setViewingVersionId] = useState<string | null>(null);
  const [viewingUrl, setViewingUrl] = useState<string | null>(null);
  const [viewingEffective, setViewingEffective] = useState<string>("-");
  const [acknowledging, setAcknowledging] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("success");
  const copy = translations[locale];

  const loadSops = () => {
    setLoading(true);
    sopService
      .getSops({ status: "active" })
      .then((res) => {
        const list = res.data ?? [];
        setSops(list);
        if (typeof window !== "undefined") {
          const targetSopId = new URLSearchParams(window.location.search).get("sop_id");
          if (targetSopId) {
            const matched = list.find((s) => s.id === targetSopId || s.current_version?.id === targetSopId);
            if (matched) {
              void openViewer(matched);
            }
          }
        }
      })
      .catch((err) => {
        setSops([]);
        setNoticeType("warning");
        setNotice(getApiErrorMessage(err, copy.loadFailed));
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    loadSops();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const categoryOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of sops) {
      if (s.category?.code) {
        map.set(s.category.code, s.category.name || s.category.code);
      }
    }
    return [...map.entries()].map(([value, label]) => ({ value, label }));
  }, [sops]);

  const riskOptions = useMemo(() => {
    const set = new Set<string>();
    for (const s of sops) {
      if (s.category?.risk_level) set.add(s.category.risk_level);
    }
    return [...set].map((v) => ({ value: v, label: v }));
  }, [sops]);

  const filteredProcedures = sops.filter((sop) => {
    const matchCategory =
      categoryCode === "all" || sop.category?.code === categoryCode;
    const matchRisk =
      riskLevel === "all" || sop.category?.risk_level === riskLevel;
    return matchCategory && matchRisk;
  });

  const openViewer = async (sop: SopItem) => {
    setViewing(sop);
    setViewingVersionId(sop.current_version?.id ?? null);
    setViewingUrl(null);
    setViewingEffective(sop.current_version?.effective_date || "-");
    try {
      const detail = await sopService.getSopDetail(sop.id);
      const versions = detail?.data?.versions ?? [];
      const current =
        versions.find((v: { id: string }) => v.id === sop.current_version?.id) ??
        versions.find((v: { status?: string }) => v.status === "published") ??
        versions[0];
      if (current?.id) {
        setViewingVersionId(current.id);
      }
      if (current?.effective_date) {
        setViewingEffective(current.effective_date);
      }
      if (current?.id) {
        const dl = await sopService.downloadVersion(sop.id, current.id);
        setViewingUrl(dl?.data?.url ?? null);
      }
    } catch {
      // Viewer still opens with metadata even if PDF file is not uploaded yet
    }
  };

  const handleDownload = async () => {
    const versionId = viewingVersionId || viewing?.current_version?.id;
    if (!viewing || !versionId) return;
    try {
      const dl = await sopService.downloadVersion(viewing.id, versionId);
      const targetUrl = (dl?.data as { download_url?: string; url?: string })?.download_url || dl?.data?.url;
      if (targetUrl) {
        window.open(targetUrl, "_blank", "noopener,noreferrer");
      } else {
        setNoticeType("warning");
        setNotice(copy.downloadFailed);
      }
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.downloadFailed));
    }
  };

  const handleAcknowledge = async () => {
    const versionId = viewingVersionId || viewing?.current_version?.id;
    if (!versionId) {
      setViewing(null);
      return;
    }
    try {
      setAcknowledging(true);
      await sopService.acknowledgeSop(versionId);
      setNoticeType("success");
      setNotice(copy.ackSuccess);
      setViewing(null);
      loadSops();
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.ackFailed));
    } finally {
      setAcknowledging(false);
    }
  };

  return (
    <EmployeeShell
      activePage="sop"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      <div className="mt-6 flex flex-wrap gap-3">
        <label>
          <span className="sr-only">{copy.department}</span>
          <select
            aria-label={copy.department}
            className="h-10 min-w-[260px] rounded-md border border-border-default bg-white px-3 text-sm text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
            onChange={(event) => setCategoryCode(event.target.value)}
            value={categoryCode}
          >
            <option value="all">{`${copy.department}: ${copy.allDepartments}`}</option>
            {categoryOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="sr-only">{copy.riskLevel}</span>
          <select
            aria-label={copy.riskLevel}
            className="h-10 min-w-[220px] rounded-md border border-border-default bg-white px-3 text-sm text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
            onChange={(event) => setRiskLevel(event.target.value)}
            value={riskLevel}
          >
            <option value="all">{`${copy.riskLevel}: ${copy.allRisks}`}</option>
            {riskOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <FilterTrigger
          fields={[
            {
              key: "category",
              label: copy.department,
              onChange: setCategoryCode,
              options: [
                { label: copy.allDepartments, value: "all" },
                ...categoryOptions,
              ],
              placeholder: copy.department,
              value: categoryCode,
            },
            {
              key: "risk",
              label: copy.riskLevel,
              onChange: setRiskLevel,
              options: [{ label: copy.allRisks, value: "all" }, ...riskOptions],
              placeholder: copy.riskLevel,
              value: riskLevel,
            },
          ]}
          onReset={() => {
            setCategoryCode("all");
            setRiskLevel("all");
          }}
        />
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-text-secondary">{copy.loading}</p>
      ) : filteredProcedures.length > 0 ? (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[800px] table-fixed border-collapse text-left">
            <colgroup>
              <col className="w-[14%]" />
              <col className="w-[43%]" />
              <col className="w-[8%]" />
              <col className="w-[14%]" />
              <col className="w-[11%]" />
              <col className="w-[10%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-border-default text-xs leading-[18px] text-text-secondary">
                <th className="px-3 pb-3 font-medium">{copy.code}</th>
                <th className="px-3 pb-3 font-medium">{copy.title}</th>
                <th className="px-3 pb-3 font-medium">{copy.version}</th>
                <th className="px-3 pb-3 font-medium">{copy.effective}</th>
                <th className="px-3 pb-3 font-medium">{copy.status}</th>
                <th className="px-3 pb-3 font-medium">{copy.action}</th>
              </tr>
            </thead>
            <tbody>
              {filteredProcedures.map((procedure) => {
                const versionNumber =
                  procedure.current_version?.version_number || "-";
                const statusLabel =
                  copy.statusLabels[procedure.status] ?? procedure.status;

                return (
                  <tr
                    className="h-14 border-b border-border-default text-sm"
                    key={procedure.id}
                  >
                    <td className="px-3 text-text-primary">{procedure.sop_code}</td>
                    <th className="px-3 text-left font-semibold text-text-primary">
                      {procedure.title}
                    </th>
                    <td className="px-3 text-text-primary">{versionNumber}</td>
                    <td className="px-3 text-text-primary">
                      {procedure.current_version?.effective_date
                        ? new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }).format(new Date(procedure.current_version.effective_date))
                        : "-"}
                    </td>
                    <td className="px-3">
                      <span
                        className={`inline-flex min-w-12 justify-center rounded-sm px-2 py-1 text-xs leading-[18px] ${
                          procedure.status === "active"
                            ? "bg-[#DCFCE7] text-[#15803D]"
                            : procedure.status === "draft"
                              ? "bg-[#FEF3C7] text-[#92400E]"
                              : "bg-[#F3F4F6] text-text-secondary"
                        }`}
                      >
                        {statusLabel}
                      </span>
                    </td>
                    <td className="px-3">
                      <button
                        className="text-sm text-action-link hover:underline"
                        onClick={() => openViewer(procedure)}
                        type="button"
                      >
                        {copy.view}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-6">
          <EmptyState message={copy.noResults} />
        </div>
      )}

      <p aria-live="polite" className="mt-4 text-xs leading-[18px] text-text-secondary">
        {copy.shownCount(filteredProcedures.length)}
      </p>

      {viewing && (
        <ViewerSopModal
          title={viewing.title}
          breadcrumb={[copy.pageTitle, viewing.title]}
          code={viewing.sop_code}
          version={viewing.current_version?.version_number || "-"}
          effective={viewingEffective}
          fileUrl={viewingUrl}
          confirmDisabled={acknowledging || viewing.current_version?.status !== "published"}
          onDownload={handleDownload}
          onConfirm={handleAcknowledge}
          onClose={() => setViewing(null)}
        />
      )}

      {notice && (
        <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />
      )}
    </EmployeeShell>
  );
}
