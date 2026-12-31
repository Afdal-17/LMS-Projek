"use client";

import { useEffect, useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { ModalForm } from "@/components/ui/modal-form";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { competencyService } from "@/lib/competencyService";
import { evaluationService } from "@/lib/evaluationService";
import { organizationService } from "@/lib/organizationService";
import { getApiErrorMessage } from "@/lib/api";

type TabKey = "kerangka" | "standar" | "matriks" | "evaluasi" | "gap";

interface CompetencyRow {
  id: string;
  code: string;
  name: string;
  name_id: string;
  name_en: string;
  levels?: Array<{ id: string; level_number: number; label: string }>;
}

interface GapRow {
  employee_id: string;
  full_name: string;
  total_required: number;
  met_or_exceeded: number;
  gap: number;
  readiness_percent: number;
}

interface PositionRow {
  id: string;
  code?: string;
  name?: string;
  name_id?: string;
  name_en?: string;
}

interface PositionRequirement {
  id: string;
  competency_name_id?: string;
  competency_name_en?: string;
  required_level_number?: number;
}

interface EmployeeRow {
  id: string;
  full_name: string;
  position?: { name?: string; name_id?: string; name_en?: string } | null;
}

interface EmployeeCompetency {
  competency_id: string;
  competency_name_id?: string;
  competency_name_en?: string;
  achieved_level_number?: number;
  status?: string;
}

interface EvaluationRow {
  id: string;
  overall_result?: string;
  submitted_at?: string | null;
  employee?: { full_name?: string } | null;
  evaluator?: { full_name?: string } | null;
  rubric?: { title?: string; title_id?: string; title_en?: string } | null;
}

const translations = {
  id: {
    pageTitle: "Kompetensi",
    subtitle: "Kelola kerangka kompetensi, standar posisi, matriks, evaluasi praktik, dan gap analysis.",
    tabs: {
      kerangka: "Kerangka",
      standar: "Standar Posisi",
      matriks: "Matriks",
      evaluasi: "Evaluasi Praktik",
      gap: "Gap Analysis",
    },
    add: "Tambah Kompetensi",
    edit: "Ubah",
    del: "Hapus",
    columns: { code: "Kode", name: "Nama", levels: "Level", action: "Aksi" },
    gapCols: { employee: "Karyawan", req: "Wajib", met: "Terpenuhi", gap: "Gap", readiness: "Kesiapan" },
    standarCols: { position: "Jabatan", competency: "Kompetensi", level: "Level Wajib", action: "Aksi" },
    matriksCols: { employee: "Karyawan", position: "Jabatan" },
    evaluasiCols: {
      employee: "Karyawan",
      evaluator: "Penilai",
      rubric: "Rubrik",
      result: "Hasil",
      date: "Tanggal",
      action: "Aksi",
    },
    results: { pass: "Lulus", fail: "Tidak Lulus", pending: "Menunggu" },
    view: "Lihat",
    allPositions: "Semua jabatan",
    empty: "Belum ada data kompetensi.",
    emptyGap: "Belum ada data gap analysis.",
    emptyStandar: "Belum ada standar posisi.",
    emptyMatriks: "Belum ada data matriks kompetensi.",
    emptyEvaluasi: "Belum ada evaluasi praktik.",
    loading: "Memuat data...",
    saved: "Berhasil disimpan.",
    deleted: "Berhasil dihapus.",
    failed: "Gagal memproses data.",
  },
  en: {
    pageTitle: "Competencies",
    subtitle: "Manage competency framework, position standards, matrix, practical evaluation, and gap analysis.",
    tabs: {
      kerangka: "Framework",
      standar: "Position Standards",
      matriks: "Matrix",
      evaluasi: "Practical Evaluation",
      gap: "Gap Analysis",
    },
    add: "Add Competency",
    edit: "Edit",
    del: "Delete",
    columns: { code: "Code", name: "Name", levels: "Levels", action: "Action" },
    gapCols: { employee: "Employee", req: "Required", met: "Met", gap: "Gap", readiness: "Readiness" },
    standarCols: { position: "Position", competency: "Competency", level: "Required Level", action: "Action" },
    matriksCols: { employee: "Employee", position: "Position" },
    evaluasiCols: {
      employee: "Employee",
      evaluator: "Evaluator",
      rubric: "Rubric",
      result: "Result",
      date: "Date",
      action: "Action",
    },
    results: { pass: "Pass", fail: "Fail", pending: "Pending" },
    view: "View",
    allPositions: "All positions",
    empty: "No competencies yet.",
    emptyGap: "No gap analysis data yet.",
    emptyStandar: "No position standards yet.",
    emptyMatriks: "No competency matrix data yet.",
    emptyEvaluasi: "No practical evaluations yet.",
    loading: "Loading data...",
    saved: "Saved successfully.",
    deleted: "Deleted successfully.",
    failed: "Failed to process data.",
  },
} as const;

export default function SuperadminCompetenciesPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [activeTab, setActiveTab] = useState<TabKey>("kerangka");
  const [competencies, setCompetencies] = useState<CompetencyRow[]>([]);
  const [gapRows, setGapRows] = useState<GapRow[]>([]);
  const [positions, setPositions] = useState<PositionRow[]>([]);
  const [requirements, setRequirements] = useState<Record<string, PositionRequirement[]>>({});
  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [empComps, setEmpComps] = useState<Record<string, EmployeeCompetency[]>>({});
  const [evaluations, setEvaluations] = useState<EvaluationRow[]>([]);
  const [positionFilter, setPositionFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [tabLoading, setTabLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("success");
  const [deleting, setDeleting] = useState<{ id: string; label: string } | null>(null);
  const [modal, setModal] = useState<{ id?: string; code: string; name_id: string; name_en: string } | null>(null);

  // Data dasar (Kerangka + Gap) dimuat saat halaman dibuka.
  const loadBase = async () => {
    setLoading(true);
    try {
      const [cRes, gRes] = await Promise.all([
        competencyService.getCompetencies({ with_levels: 1, per_page: 100 }),
        competencyService.getGapSummary().catch(() => ({ data: { employees: [] } })),
      ]);
      setCompetencies(cRes?.data ?? []);
      setGapRows(gRes?.data?.employees ?? []);
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBase();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  // Muat data tab saat pertama kali dibuka.
  useEffect(() => {
    const load = async () => {
      if (activeTab === "standar" && positions.length === 0) {
        setTabLoading(true);
        try {
          const pRes = await organizationService.getPositions({ per_page: 100 });
          const pList: PositionRow[] = pRes?.data ?? [];
          setPositions(pList);
          const reqEntries = await Promise.all(
            pList.map(async (p) => {
              const r = await competencyService.getPositionRequirements(p.id).catch(() => ({ data: [] }));
              return [p.id, r?.data ?? []] as const;
            })
          );
          setRequirements(Object.fromEntries(reqEntries));
        } catch (err) {
          setNoticeType("warning");
          setNotice(getApiErrorMessage(err, copy.failed));
        } finally {
          setTabLoading(false);
        }
      }

      if (activeTab === "matriks" && employees.length === 0) {
        setTabLoading(true);
        try {
          const eRes = await organizationService.getEmployees({ per_page: 100 });
          const eList: EmployeeRow[] = eRes?.data ?? [];
          setEmployees(eList);
          const compEntries = await Promise.all(
            eList.map(async (e) => {
              const c = await competencyService.getEmployeeCompetencies(e.id).catch(() => ({ data: [] }));
              return [e.id, c?.data ?? []] as const;
            })
          );
          setEmpComps(Object.fromEntries(compEntries));
        } catch (err) {
          setNoticeType("warning");
          setNotice(getApiErrorMessage(err, copy.failed));
        } finally {
          setTabLoading(false);
        }
      }

      if (activeTab === "evaluasi" && evaluations.length === 0) {
        setTabLoading(true);
        try {
          const vRes = await evaluationService.getPracticalEvaluations({ per_page: 100 }).catch(() => ({ data: [] }));
          setEvaluations(vRes?.data ?? []);
        } catch (err) {
          setNoticeType("warning");
          setNotice(getApiErrorMessage(err, copy.failed));
        } finally {
          setTabLoading(false);
        }
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const saveCompetency = async () => {
    if (!modal) return;
    try {
      if (modal.id) {
        await competencyService.updateCompetency(modal.id, {
          name_id: modal.name_id,
          name_en: modal.name_en || modal.name_id,
        });
      } else {
        await competencyService.createCompetency({
          code: modal.code,
          name_id: modal.name_id,
          name_en: modal.name_en || modal.name_id,
        });
      }
      setModal(null);
      setNoticeType("success");
      setNotice(copy.saved);
      loadBase();
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await competencyService.deleteCompetency(id);
      setNoticeType("success");
      setNotice(copy.deleted);
      loadBase();
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    }
  };

  const statusChip = (status?: string) => {
    const map: Record<string, string> = {
      met: "bg-emerald-50 text-emerald-700",
      exceeded: "bg-emerald-50 text-emerald-700",
      gap: "bg-amber-50 text-amber-700",
      developing: "bg-[#F3F4F6] text-text-secondary",
    };
    return map[status ?? ""] ?? "bg-[#F3F4F6] text-text-secondary";
  };

  const filteredPositions =
    positionFilter === "all" ? positions : positions.filter((p) => p.id === positionFilter);

  return (
    <SuperadminShell activePage="competencies" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
      <div className="space-y-6">
        <p className="text-sm text-text-secondary">{copy.subtitle}</p>
        <div className="border-b border-border-default">
          <nav className="flex gap-8">
            {(Object.keys(copy.tabs) as TabKey[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`border-b-2 pb-3 text-sm font-medium ${
                  activeTab === tab ? "border-brand-navy text-brand-navy" : "border-transparent text-text-secondary"
                }`}
              >
                {copy.tabs[tab]}
              </button>
            ))}
          </nav>
        </div>

        {loading || tabLoading ? (
          <p className="text-sm text-text-secondary">{copy.loading}</p>
        ) : activeTab === "kerangka" ? (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setModal({ code: "", name_id: "", name_en: "" })}
              className="rounded-sm bg-brand-navy px-4 py-2 text-sm font-medium text-white hover:bg-brand-sidebar"
            >
              {copy.add}
            </button>
            {competencies.length === 0 ? (
              <EmptyState message={copy.empty} />
            ) : (
              <div className="overflow-x-auto border-y border-border-default">
                <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                  <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                    <tr>
                      <th className="p-3">{copy.columns.code}</th>
                      <th className="p-3">{copy.columns.name}</th>
                      <th className="p-3">{copy.columns.levels}</th>
                      <th className="p-3">{copy.columns.action}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-default">
                    {competencies.map((c) => (
                      <tr key={c.id}>
                        <td className="p-3 text-text-secondary">{c.code}</td>
                        <td className="p-3 font-semibold">{locale === "en" ? c.name_en || c.name : c.name_id || c.name}</td>
                        <td className="p-3">{c.levels?.length ?? 0}</td>
                        <td className="p-3 space-x-3">
                          <button
                            type="button"
                            onClick={() => setModal({ id: c.id, code: c.code, name_id: c.name_id, name_en: c.name_en })}
                            className="text-action-link hover:underline"
                          >
                            {copy.edit}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleting({
                                id: c.id,
                                label: (locale === "en" ? c.name_en || c.name_id : c.name_id) || c.code,
                              })
                            }
                            className="text-red-600 hover:underline"
                          >
                            {copy.del}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : activeTab === "standar" ? (
          <div className="space-y-4">
            <select
              value={positionFilter}
              onChange={(e) => setPositionFilter(e.target.value)}
              className="h-10 w-64 rounded-sm border border-border-default bg-white px-3 text-sm"
            >
              <option value="all">{copy.allPositions}</option>
              {positions.map((p) => (
                <option key={p.id} value={p.id}>
                  {locale === "en" ? p.name_en || p.name || p.code : p.name_id || p.name || p.code}
                </option>
              ))}
            </select>
            {filteredPositions.length === 0 ? (
              <EmptyState message={copy.emptyStandar} />
            ) : (
              <div className="overflow-x-auto border-y border-border-default">
                <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                  <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                    <tr>
                      <th className="p-3">{copy.standarCols.position}</th>
                      <th className="p-3">{copy.standarCols.competency}</th>
                      <th className="p-3">{copy.standarCols.level}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-default">
                    {filteredPositions.flatMap((p) =>
                      (requirements[p.id] ?? []).length === 0 ? (
                        <tr key={`${p.id}-empty`}>
                          <td className="p-3 font-medium">
                            {locale === "en" ? p.name_en || p.name || p.code : p.name_id || p.name || p.code}
                          </td>
                          <td className="p-3 text-text-secondary" colSpan={2}>
                            —
                          </td>
                        </tr>
                      ) : (
                        (requirements[p.id] ?? []).map((r, idx) => (
                          <tr key={r.id}>
                            <td className="p-3 font-medium">
                              {idx === 0
                                ? locale === "en"
                                  ? p.name_en || p.name || p.code
                                  : p.name_id || p.name || p.code
                                : ""}
                            </td>
                            <td className="p-3">
                              {locale === "en" ? r.competency_name_en || r.competency_name_id : r.competency_name_id || r.competency_name_en}
                            </td>
                            <td className="p-3">{r.required_level_number ?? "—"}</td>
                          </tr>
                        ))
                      )
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : activeTab === "matriks" ? (
          competencies.length === 0 || employees.length === 0 ? (
            <EmptyState message={copy.emptyMatriks} />
          ) : (
            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                  <tr>
                    <th className="p-3">{copy.matriksCols.employee}</th>
                    <th className="p-3">{copy.matriksCols.position}</th>
                    {competencies.map((c) => (
                      <th key={c.id} className="p-3">
                        {locale === "en" ? c.name_en || c.name : c.name_id || c.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {employees.map((e) => {
                    const comps = empComps[e.id] ?? [];
                    return (
                      <tr key={e.id}>
                        <td className="p-3 font-medium">{e.full_name}</td>
                        <td className="p-3 text-text-secondary">
                          {locale === "en" ? e.position?.name_en || e.position?.name : e.position?.name_id || e.position?.name || "—"}
                        </td>
                        {competencies.map((c) => {
                          const rec = comps.find((x) => x.competency_id === c.id);
                          return (
                            <td key={c.id} className="p-3">
                              {rec ? (
                                <span className={`rounded-sm px-2 py-0.5 text-xs ${statusChip(rec.status)}`}>
                                  {rec.achieved_level_number ?? "—"}
                                </span>
                              ) : (
                                <span className="text-text-secondary">—</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : activeTab === "evaluasi" ? (
          evaluations.length === 0 ? (
            <EmptyState message={copy.emptyEvaluasi} />
          ) : (
            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                  <tr>
                    <th className="p-3">{copy.evaluasiCols.employee}</th>
                    <th className="p-3">{copy.evaluasiCols.evaluator}</th>
                    <th className="p-3">{copy.evaluasiCols.rubric}</th>
                    <th className="p-3">{copy.evaluasiCols.result}</th>
                    <th className="p-3">{copy.evaluasiCols.date}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {evaluations.map((v) => {
                    const isPass = v.overall_result === "pass" || v.overall_result === "passed";
                    const isFail = v.overall_result === "fail" || v.overall_result === "failed";
                    return (
                      <tr key={v.id}>
                        <td className="p-3 font-medium">{v.employee?.full_name || "—"}</td>
                        <td className="p-3">{v.evaluator?.full_name || "—"}</td>
                        <td className="p-3">
                          {locale === "en"
                            ? v.rubric?.title_en || v.rubric?.title_id || v.rubric?.title || "—"
                            : v.rubric?.title_id || v.rubric?.title_en || v.rubric?.title || "—"}
                        </td>
                        <td className="p-3">
                          <span
                            className={`rounded-sm px-2 py-0.5 text-xs ${
                              isPass
                                ? "bg-emerald-50 text-emerald-700"
                                : isFail
                                  ? "bg-red-50 text-red-600"
                                  : "bg-[#F3F4F6] text-text-secondary"
                            }`}
                          >
                            {isPass ? copy.results.pass : isFail ? copy.results.fail : copy.results.pending}
                          </span>
                        </td>
                        <td className="p-3 text-text-secondary">
                          {v.submitted_at ? new Date(v.submitted_at).toLocaleDateString() : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : gapRows.length === 0 ? (
          <EmptyState message={copy.emptyGap} />
        ) : (
          <div className="overflow-x-auto border-y border-border-default">
            <table className="w-full min-w-[650px] border-collapse text-left text-sm">
              <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                <tr>
                  <th className="p-3">{copy.gapCols.employee}</th>
                  <th className="p-3">{copy.gapCols.req}</th>
                  <th className="p-3">{copy.gapCols.met}</th>
                  <th className="p-3">{copy.gapCols.gap}</th>
                  <th className="p-3">{copy.gapCols.readiness}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {gapRows.map((g) => (
                  <tr key={g.employee_id}>
                    <td className="p-3 font-medium">{g.full_name}</td>
                    <td className="p-3">{g.total_required}</td>
                    <td className="p-3">{g.met_or_exceeded}</td>
                    <td className="p-3">{g.gap}</td>
                    <td className="p-3 font-semibold">{g.readiness_percent}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {modal && (
          <ModalForm title={modal.id ? copy.edit : copy.add} isOpen={!!modal} onClose={() => setModal(null)} onSubmit={saveCompetency}>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.columns.code}</label>
              <input
                type="text"
                disabled={!!modal.id}
                value={modal.code}
                onChange={(e) => setModal({ ...modal, code: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm disabled:bg-[#F3F4F6]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.columns.name} (ID)</label>
              <input
                type="text"
                value={modal.name_id}
                onChange={(e) => setModal({ ...modal, name_id: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.columns.name} (EN)</label>
              <input
                type="text"
                value={modal.name_en}
                onChange={(e) => setModal({ ...modal, name_en: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
          </ModalForm>
        )}

        {notice && <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />}
        {deleting && (
          <ConfirmModal
            danger
            itemLabel={deleting.label}
            onConfirm={() => handleDelete(deleting.id)}
            onClose={() => setDeleting(null)}
          />
        )}
      </div>
    </SuperadminShell>
  );
}
