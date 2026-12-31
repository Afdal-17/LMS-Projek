"use client";

import { useEffect, useState } from "react";
import { HrShell } from "./hr-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { EmptyState } from "@/components/ui/empty-error-state";
import { ModalForm } from "@/components/ui/modal-form";
import { Toast } from "@/components/ui/toast";
import { certificateService } from "@/lib/certificateService";
import { organizationService } from "@/lib/organizationService";
import { courseService } from "@/lib/courseService";
import { getCachedAuthUser } from "@/lib/authService";
import { getApiErrorMessage } from "@/lib/api";

interface CertRow {
  id: string;
  verification_id: string;
  status: string;
  issued_at?: string | null;
  expires_at?: string | null;
  employee?: { full_name?: string } | null;
  template?: { name?: string } | null;
}

interface OptionItem {
  id: string;
  label: string;
}

const translations = {
  id: {
    pageTitle: "Sertifikat",
    subtitle: "Daftar sertifikat yang telah diterbitkan untuk karyawan.",
    issue: "Terbitkan Sertifikat",
    idCol: "ID Verifikasi",
    emp: "Karyawan",
    tpl: "Template",
    course: "Kursus (opsional)",
    issued: "Terbit",
    expires: "Berakhir",
    status: "Status",
    action: "Aksi",
    download: "Unduh",
    revoke: "Cabut",
    revokeTitle: "Cabut Sertifikat",
    revokeReason: "Alasan pencabutan",
    statuses: { active: "Aktif", expired: "Kedaluwarsa", revoked: "Dicabut" } as Record<string, string>,
    issuedOk: "Sertifikat berhasil diterbitkan.",
    revokedOk: "Sertifikat berhasil dicabut.",
    empty: "Belum ada sertifikat.",
    loading: "Memuat sertifikat...",
    loadFailed: "Gagal memuat daftar sertifikat.",
  },
  en: {
    pageTitle: "Certificates",
    subtitle: "Issued certificates for employees.",
    issue: "Issue Certificate",
    idCol: "Verification ID",
    emp: "Employee",
    tpl: "Template",
    course: "Course (optional)",
    issued: "Issued",
    expires: "Expires",
    status: "Status",
    action: "Action",
    download: "Download",
    revoke: "Revoke",
    revokeTitle: "Revoke Certificate",
    revokeReason: "Revocation reason",
    statuses: { active: "Active", expired: "Expired", revoked: "Revoked" } as Record<string, string>,
    issuedOk: "Certificate issued successfully.",
    revokedOk: "Certificate revoked successfully.",
    empty: "No certificates yet.",
    loading: "Loading certificates...",
    loadFailed: "Failed to load certificates.",
  },
} as const;

export default function HrCertificatesPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [rows, setRows] = useState<CertRow[]>([]);
  const [employees, setEmployees] = useState<OptionItem[]>([]);
  const [templates, setTemplates] = useState<OptionItem[]>([]);
  const [courses, setCourses] = useState<OptionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("warning");
  const [issueModal, setIssueModal] = useState<{
    employee_id: string;
    template_id: string;
    course_id: string;
  } | null>(null);
  const [revokeModal, setRevokeModal] = useState<{ id: string; reason: string } | null>(null);

  const loadData = () => {
    setLoading(true);
    Promise.all([
      certificateService.getCertificates(),
      organizationService.getEmployees({ per_page: 100 }).catch(() => ({ data: [] })),
      certificateService.getTemplates().catch(() => ({ data: [] })),
      courseService.getCourses({ per_page: 100 }).catch(() => ({ data: [] })),
    ])
      .then(([cRes, eRes, tRes, coRes]) => {
        setRows(cRes?.data ?? []);
        // Sertifikat tidak boleh diterbitkan ke diri sendiri — sembunyikan
        // employee milik pengguna login dari pilihan modal "Terbitkan".
        const currentEmployeeId = getCachedAuthUser()?.employee?.id;
        setEmployees(
          (eRes?.data ?? [])
            .filter((e: any) => e.id !== currentEmployeeId)
            .map((e: any) => ({ id: e.id, label: e.full_name }))
        );
        setTemplates((tRes?.data ?? []).map((t: any) => ({ id: t.id, label: t.name })));
        setCourses((coRes?.data ?? []).map((c: any) => ({ id: c.id, label: c.title || c.code })));
      })
      .catch((err) => {
        setNoticeType("warning");
        setNotice(getApiErrorMessage(err, copy.loadFailed));
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const handleDownload = async (id: string) => {
    try {
      const res = await certificateService.downloadCertificate(id);
      if (res?.data?.url) window.open(res.data.url, "_blank", "noopener,noreferrer");
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.loadFailed));
    }
  };

  const handleIssue = async () => {
    if (!issueModal || !issueModal.employee_id || !issueModal.template_id) return;
    try {
      await certificateService.issueCertificate({
        employee_id: issueModal.employee_id,
        template_id: issueModal.template_id,
        course_id: issueModal.course_id || null,
      });
      setIssueModal(null);
      setNoticeType("success");
      setNotice(copy.issuedOk);
      loadData();
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.loadFailed));
    }
  };

  const handleRevoke = async () => {
    if (!revokeModal) return;
    try {
      await certificateService.revokeCertificate(revokeModal.id, revokeModal.reason || "Revoked by HR");
      setRevokeModal(null);
      setNoticeType("success");
      setNotice(copy.revokedOk);
      loadData();
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.loadFailed));
    }
  };

  return (
    <HrShell activePage="certificates" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-text-secondary">{copy.subtitle}</p>
          <button
            type="button"
            onClick={() =>
              setIssueModal({
                employee_id: employees[0]?.id ?? "",
                template_id: templates[0]?.id ?? "",
                course_id: "",
              })
            }
            className="rounded-sm bg-brand-navy px-4 py-2 text-sm font-medium text-white hover:bg-brand-sidebar"
          >
            {copy.issue}
          </button>
        </div>
        {loading ? (
          <p className="text-sm text-text-secondary">{copy.loading}</p>
        ) : rows.length === 0 ? (
          <EmptyState message={copy.empty} />
        ) : (
          <div className="overflow-x-auto border-y border-border-default">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                <tr>
                  <th className="p-3">{copy.idCol}</th>
                  <th className="p-3">{copy.emp}</th>
                  <th className="p-3">{copy.tpl}</th>
                  <th className="p-3">{copy.issued}</th>
                  <th className="p-3">{copy.expires}</th>
                  <th className="p-3">{copy.status}</th>
                  <th className="p-3">{copy.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {rows.map((c) => (
                  <tr key={c.id}>
                    <td className="p-3 font-mono text-xs">{c.verification_id}</td>
                    <td className="p-3 font-medium">{c.employee?.full_name || "—"}</td>
                    <td className="p-3">{c.template?.name || "—"}</td>
                    <td className="p-3 text-text-secondary">{c.issued_at ? new Date(c.issued_at).toLocaleDateString() : "—"}</td>
                    <td className="p-3 text-text-secondary">{c.expires_at ? new Date(c.expires_at).toLocaleDateString() : "—"}</td>
                    <td className="p-3">
                      <span
                        className={`rounded-sm px-2 py-0.5 text-xs ${
                          c.status === "active"
                            ? "bg-emerald-50 text-emerald-700"
                            : c.status === "revoked"
                              ? "bg-red-50 text-red-700"
                              : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {copy.statuses[c.status] ?? c.status}
                      </span>
                    </td>
                    <td className="p-3 space-x-3 whitespace-nowrap">
                      <button type="button" onClick={() => handleDownload(c.id)} className="text-action-link hover:underline">
                        {copy.download}
                      </button>
                      {c.status === "active" && (
                        <button
                          type="button"
                          onClick={() => setRevokeModal({ id: c.id, reason: "" })}
                          className="text-red-600 hover:underline"
                        >
                          {copy.revoke}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {issueModal && (
          <ModalForm title={copy.issue} isOpen={!!issueModal} onClose={() => setIssueModal(null)} onSubmit={handleIssue}>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.emp}</label>
              <select
                value={issueModal.employee_id}
                onChange={(e) => setIssueModal({ ...issueModal, employee_id: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm"
              >
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.tpl}</label>
              <select
                value={issueModal.template_id}
                onChange={(e) => setIssueModal({ ...issueModal, template_id: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm"
              >
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.course}</label>
              <select
                value={issueModal.course_id}
                onChange={(e) => setIssueModal({ ...issueModal, course_id: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm"
              >
                <option value="">—</option>
                {courses.map((co) => (
                  <option key={co.id} value={co.id}>
                    {co.label}
                  </option>
                ))}
              </select>
            </div>
          </ModalForm>
        )}

        {revokeModal && (
          <ModalForm
            title={copy.revokeTitle}
            isOpen={!!revokeModal}
            onClose={() => setRevokeModal(null)}
            onSubmit={handleRevoke}
          >
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.revokeReason}</label>
              <input
                type="text"
                value={revokeModal.reason}
                onChange={(e) => setRevokeModal({ ...revokeModal, reason: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
          </ModalForm>
        )}

        {notice && <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />}
      </div>
    </HrShell>
  );
}
