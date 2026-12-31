"use client";

import { useEffect, useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { ModalForm } from "@/components/ui/modal-form";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { certificateService } from "@/lib/certificateService";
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

interface TemplateRow {
  id: string;
  code: string;
  name: string;
  template_storage_key: string;
  validity_months?: number | null;
  is_active: boolean;
  has_file?: boolean;
  preview_url?: string | null;
}

const translations = {
  id: {
    pageTitle: "Sertifikasi",
    subtitle: "Kelola sertifikat terbit dan template sertifikat perusahaan.",
    tabs: { issued: "Sertifikat Terbit", templates: "Template", renewal: "Perpanjangan" },
    addTpl: "Tambah Template",
    edit: "Ubah",
    del: "Hapus",
    revoke: "Cabut",
    download: "Unduh",
    cols: { id: "ID Verifikasi", emp: "Karyawan", tpl: "Template", issued: "Terbit", expires: "Tanggal Kedaluwarsa", status: "Status", action: "Aksi" },
    renFilter: "Status",
    renAll: "Semua status",
    renView: "Lihat",
    renEmpty: "Belum ada sertifikat.",
    renCols: { name: "Nama sertifikat", emp: "Karyawan", expires: "Tanggal Kedaluwarsa", status: "Status", action: "Aksi" },
    renStatus: { active: "Aktif", expiring: "Mendekati kedaluwarsa", expired: "Kedaluwarsa", revoked: "Dicabut" },
    tplCols: { code: "Kode", name: "Nama Template", key: "Desain / File", validity: "Masa Berlaku (bln)", status: "Status", action: "Aksi" },
    uploadLabel: "Unggah Desain Sertifikat Perusahaan (PNG / JPG / WebP / PDF, maks. 5 MB)",
    uploadHint: "Disarankan PNG/JPG landscape A4 (mis. 1754×1240 px). Desain gambar akan otomatis menjadi latar PDF sertifikat.",
    preview: "Lihat Desain",
    activeLabel: "Aktif",
    revokeTitle: "Cabut Sertifikat",
    revokeMsg: (id: string) => `Masukkan alasan pencabutan sertifikat ${id}.`,
    emptyCerts: "Belum ada sertifikat yang diterbitkan.",
    emptyTpls: "Belum ada template sertifikat.",
    loading: "Memuat data...",
    saved: "Berhasil disimpan.",
    deleted: "Template berhasil dihapus.",
    revoked: "Sertifikat berhasil dicabut.",
    failed: "Gagal memproses permintaan.",
  },
  en: {
    pageTitle: "Certifications",
    subtitle: "Manage issued certificates and certificate templates.",
    tabs: { issued: "Issued Certificates", templates: "Templates", renewal: "Renewal" },
    addTpl: "Add Template",
    edit: "Edit",
    del: "Delete",
    revoke: "Revoke",
    download: "Download",
    cols: { id: "Verification ID", emp: "Employee", tpl: "Template", issued: "Issued", expires: "Expiry Date", status: "Status", action: "Action" },
    renFilter: "Status",
    renAll: "All statuses",
    renView: "View",
    renEmpty: "No certificates yet.",
    renCols: { name: "Certificate name", emp: "Employee", expires: "Expiry Date", status: "Status", action: "Action" },
    renStatus: { active: "Active", expiring: "Expiring soon", expired: "Expired", revoked: "Revoked" },
    tplCols: { code: "Code", name: "Template Name", key: "Design / File", validity: "Validity (mo)", status: "Status", action: "Action" },
    uploadLabel: "Upload Company Certificate Design (PNG / JPG / WebP / PDF, max 5 MB)",
    uploadHint: "Recommended A4 landscape PNG/JPG (e.g. 1754×1240 px). Image designs are embedded directly as the PDF certificate background.",
    preview: "Preview Design",
    activeLabel: "Active",
    revokeTitle: "Revoke Certificate",
    revokeMsg: (id: string) => `Provide a reason to revoke certificate ${id}.`,
    emptyCerts: "No certificates issued yet.",
    emptyTpls: "No certificate templates yet.",
    loading: "Loading data...",
    saved: "Saved successfully.",
    deleted: "Template deleted successfully.",
    revoked: "Certificate revoked successfully.",
    failed: "Failed to process request.",
  },
} as const;

export default function SuperadminCertificationsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [activeTab, setActiveTab] = useState<"issued" | "templates" | "renewal">("issued");
  const [certs, setCerts] = useState<CertRow[]>([]);
  const [templates, setTemplates] = useState<TemplateRow[]>([]);
  const [renewalFilter, setRenewalFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("success");
  const [deleting, setDeleting] = useState<{ id: string; label: string } | null>(null);
  const [revoking, setRevoking] = useState<CertRow | null>(null);
  const [tplModal, setTplModal] = useState<{
    id?: string;
    code: string;
    name: string;
    template_storage_key: string;
    validity_months: string;
    is_active: boolean;
    file?: File | null;
  } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [cRes, tRes] = await Promise.all([
        certificateService.getCertificates(),
        certificateService.getTemplates(),
      ]);
      setCerts(cRes?.data ?? []);
      setTemplates(tRes?.data ?? []);
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const handleSaveTemplate = async () => {
    if (!tplModal) return;
    try {
      if (tplModal.id) {
        await certificateService.updateTemplate(tplModal.id, {
          code: tplModal.code,
          name: tplModal.name,
          template_storage_key: tplModal.template_storage_key,
          validity_months: tplModal.validity_months ? Number(tplModal.validity_months) : null,
          is_active: tplModal.is_active,
        });
        if (tplModal.file) {
          await certificateService.uploadTemplateDesign(tplModal.id, tplModal.file);
        }
      } else if (tplModal.file) {
        const form = new FormData();
        form.append("code", tplModal.code);
        form.append("name", tplModal.name);
        if (tplModal.template_storage_key) {
          form.append("template_storage_key", tplModal.template_storage_key);
        }
        if (tplModal.validity_months) {
          form.append("validity_months", tplModal.validity_months);
        }
        form.append("is_active", tplModal.is_active ? "1" : "0");
        form.append("template_file", tplModal.file);
        await certificateService.createTemplate(form);
      } else {
        await certificateService.createTemplate({
          code: tplModal.code,
          name: tplModal.name,
          template_storage_key: tplModal.template_storage_key,
          validity_months: tplModal.validity_months ? Number(tplModal.validity_months) : null,
          is_active: tplModal.is_active,
        });
      }
      setTplModal(null);
      setNoticeType("success");
      setNotice(copy.saved);
      loadData();
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    try {
      await certificateService.deleteTemplate(id);
      setNoticeType("success");
      setNotice(copy.deleted);
      loadData();
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    }
  };

  const handleDownload = async (id: string) => {
    try {
      const res = await certificateService.downloadCertificate(id);
      if (res?.data?.url) window.open(res.data.url, "_blank", "noopener,noreferrer");
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    }
  };

  // Status perpanjangan diturunkan dari tanggal kedaluwarsa (PRD 7.9 / 7.11).
  const renewalStatus = (c: CertRow): "active" | "expiring" | "expired" | "revoked" => {
    if (c.status === "revoked") return "revoked";
    if (!c.expires_at) return "active";
    const days = (new Date(c.expires_at).getTime() - Date.now()) / 86_400_000;
    if (days < 0) return "expired";
    if (days <= 30) return "expiring";
    return "active";
  };

  const renewalRows = certs
    .filter((c) => renewalFilter === "all" || renewalStatus(c) === renewalFilter)
    .sort((a, b) => new Date(a.expires_at ?? 0).getTime() - new Date(b.expires_at ?? 0).getTime());

  return (
    <SuperadminShell activePage="certifications" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
      <div className="space-y-6">
        <p className="text-sm text-text-secondary">{copy.subtitle}</p>
        <div className="border-b border-border-default">
          <nav className="flex gap-8">
            {(["issued", "templates", "renewal"] as const).map((tab) => (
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

        {loading ? (
          <p className="text-sm text-text-secondary">{copy.loading}</p>
        ) : activeTab === "issued" ? (
          certs.length === 0 ? (
            <EmptyState message={copy.emptyCerts} />
          ) : (
            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                  <tr>
                    <th className="p-3">{copy.cols.id}</th>
                    <th className="p-3">{copy.cols.emp}</th>
                    <th className="p-3">{copy.cols.tpl}</th>
                    <th className="p-3">{copy.cols.issued}</th>
                    <th className="p-3">{copy.cols.expires}</th>
                    <th className="p-3">{copy.cols.status}</th>
                    <th className="p-3">{copy.cols.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {certs.map((c) => (
                    <tr key={c.id}>
                      <td className="p-3 font-mono text-xs">{c.verification_id}</td>
                      <td className="p-3 font-medium">{c.employee?.full_name || "—"}</td>
                      <td className="p-3">{c.template?.name || "—"}</td>
                      <td className="p-3 text-text-secondary">{c.issued_at ? new Date(c.issued_at).toLocaleDateString() : "—"}</td>
                      <td className="p-3 text-text-secondary">{c.expires_at ? new Date(c.expires_at).toLocaleDateString() : "—"}</td>
                      <td className="p-3">{c.status}</td>
                      <td className="p-3 space-x-3">
                        <button type="button" onClick={() => handleDownload(c.id)} className="text-action-link hover:underline">
                          {copy.download}
                        </button>
                        {c.status === "active" && (
                          <button type="button" onClick={() => setRevoking(c)} className="text-red-600 hover:underline">
                            {copy.revoke}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : activeTab === "renewal" ? (
          <div className="space-y-4">
            <div className="w-56">
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.renFilter}</label>
              <select
                value={renewalFilter}
                onChange={(e) => setRenewalFilter(e.target.value)}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm"
              >
                <option value="all">{copy.renAll}</option>
                <option value="active">{copy.renStatus.active}</option>
                <option value="expiring">{copy.renStatus.expiring}</option>
                <option value="expired">{copy.renStatus.expired}</option>
                <option value="revoked">{copy.renStatus.revoked}</option>
              </select>
            </div>
            {renewalRows.length === 0 ? (
              <EmptyState message={copy.renEmpty} />
            ) : (
              <div className="overflow-x-auto border-y border-border-default">
                <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                  <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                    <tr>
                      <th className="p-3">{copy.renCols.name}</th>
                      <th className="p-3">{copy.renCols.emp}</th>
                      <th className="p-3">{copy.renCols.expires}</th>
                      <th className="p-3">{copy.renCols.status}</th>
                      <th className="p-3">{copy.renCols.action}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-default">
                    {renewalRows.map((c) => {
                      const st = renewalStatus(c);
                      return (
                        <tr key={c.id}>
                          <td className="p-3 font-medium">{c.template?.name || c.verification_id}</td>
                          <td className="p-3">{c.employee?.full_name || "—"}</td>
                          <td className="p-3 text-text-secondary">
                            {c.expires_at ? new Date(c.expires_at).toLocaleDateString() : "—"}
                          </td>
                          <td className="p-3">
                            <span
                              className={`rounded-sm px-2 py-0.5 text-xs ${
                                st === "active"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : st === "expiring"
                                    ? "bg-amber-50 text-amber-700"
                                    : st === "expired"
                                      ? "bg-[#F3F4F6] text-text-secondary"
                                      : "bg-red-50 text-red-600"
                              }`}
                            >
                              {copy.renStatus[st]}
                            </span>
                          </td>
                          <td className="p-3">
                            <button
                              type="button"
                              onClick={() => handleDownload(c.id)}
                              className="text-action-link hover:underline"
                            >
                              {copy.renView}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setTplModal({ code: "", name: "", template_storage_key: "", validity_months: "12", is_active: true, file: null })}
              className="rounded-sm bg-brand-navy px-4 py-2 text-sm font-medium text-white hover:bg-brand-sidebar"
            >
              {copy.addTpl}
            </button>
            {templates.length === 0 ? (
              <EmptyState message={copy.emptyTpls} />
            ) : (
              <div className="overflow-x-auto border-y border-border-default">
                <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                  <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                    <tr>
                      <th className="p-3">{copy.tplCols.code}</th>
                      <th className="p-3">{copy.tplCols.name}</th>
                      <th className="p-3">{copy.tplCols.key}</th>
                      <th className="p-3">{copy.tplCols.validity}</th>
                      <th className="p-3">{copy.tplCols.status}</th>
                      <th className="p-3">{copy.tplCols.action}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-default">
                    {templates.map((t) => (
                      <tr key={t.id}>
                        <td className="p-3 text-text-secondary">{t.code}</td>
                        <td className="p-3 font-medium">{t.name}</td>
                        <td className="p-3 font-mono text-xs">
                          <div className="flex flex-col gap-1">
                            <span>{t.template_storage_key}</span>
                            {t.preview_url && (
                              <a
                                href={t.preview_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-sans text-action-link hover:underline"
                              >
                                {copy.preview}
                              </a>
                            )}
                          </div>
                        </td>
                        <td className="p-3">{t.validity_months ?? "—"}</td>
                        <td className="p-3">{t.is_active ? "active" : "inactive"}</td>
                        <td className="p-3 space-x-3">
                          <button
                            type="button"
                            onClick={() =>
                              setTplModal({
                                id: t.id,
                                code: t.code,
                                name: t.name,
                                template_storage_key: t.template_storage_key,
                                validity_months: String(t.validity_months ?? ""),
                                is_active: !!t.is_active,
                              })
                            }
                            className="text-action-link hover:underline"
                          >
                            {copy.edit}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleting({ id: t.id, label: t.name })}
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
        )}

        {revoking && (
          <ConfirmModal
            danger
            title={copy.revokeTitle}
            message={copy.revokeMsg(revoking.verification_id)}
            onConfirm={async (reason) => {
              try {
                await certificateService.revokeCertificate(revoking.id, reason || "Revoked by administrator");
                setNoticeType("success");
                setNotice(copy.revoked);
                setRevoking(null);
                loadData();
              } catch (err) {
                setNoticeType("warning");
                setNotice(getApiErrorMessage(err, copy.failed));
                setRevoking(null);
              }
            }}
            onClose={() => setRevoking(null)}
          />
        )}

        {tplModal && (
          <ModalForm title={tplModal.id ? copy.edit : copy.addTpl} isOpen={!!tplModal} onClose={() => setTplModal(null)} onSubmit={handleSaveTemplate}>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.tplCols.code}</label>
              <input
                type="text"
                value={tplModal.code}
                onChange={(e) => setTplModal({ ...tplModal, code: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.tplCols.name}</label>
              <input
                type="text"
                value={tplModal.name}
                onChange={(e) => setTplModal({ ...tplModal, name: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.uploadLabel}</label>
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.webp,.pdf,image/png,image/jpeg,image/webp,application/pdf"
                onChange={(e) => setTplModal({ ...tplModal, file: e.target.files?.[0] ?? null })}
                className="block w-full rounded-sm border border-border-default bg-white px-3 py-2 text-xs text-text-primary file:mr-3 file:rounded-sm file:border-0 file:bg-surface-selected file:px-3 file:py-1 file:text-xs file:font-medium file:text-brand-navy"
              />
              <p className="mt-1 text-[11px] text-text-secondary">{copy.uploadHint}</p>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.tplCols.key}</label>
              <input
                type="text"
                value={tplModal.template_storage_key}
                onChange={(e) => setTplModal({ ...tplModal, template_storage_key: e.target.value })}
                placeholder="certificate-templates/desain.png"
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.tplCols.validity}</label>
              <input
                type="number"
                value={tplModal.validity_months}
                onChange={(e) => setTplModal({ ...tplModal, validity_months: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-text-primary">
              <input
                type="checkbox"
                checked={tplModal.is_active}
                onChange={(e) => setTplModal({ ...tplModal, is_active: e.target.checked })}
                className="size-4 rounded-sm border-border-default"
              />
              {copy.activeLabel}
            </label>
          </ModalForm>
        )}

        {notice && <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />}
        {deleting && (
          <ConfirmModal
            danger
            itemLabel={deleting.label}
            onConfirm={() => handleDeleteTemplate(deleting.id)}
            onClose={() => setDeleting(null)}
          />
        )}
      </div>
    </SuperadminShell>
  );
}
