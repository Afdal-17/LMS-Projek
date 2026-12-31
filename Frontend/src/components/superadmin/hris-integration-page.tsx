"use client";

import { useState, useEffect } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { ModalForm } from "@/components/ui/modal-form";
import { EmptyState } from "@/components/ui/empty-error-state";
import { ChevronDown, Eye, EyeOff } from "lucide-react";
import { Toast } from "@/components/ui/toast";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { reportService } from "@/lib/reportService";
import { systemService } from "@/lib/systemService";
import { getApiErrorMessage } from "@/lib/api";
import { useSubmitLock } from "@/lib/useSubmitLock";

interface SyncLogRow {
  id: string;
  trigger_type?: string;
  status?: string;
  total_records?: number;
  succeeded_records?: number;
  failed_records?: number;
  skipped_records?: number;
  error_details?: unknown;
  started_at?: string;
  finished_at?: string;
  created_at?: string;
  triggered_by?: { email?: string };
}

interface FieldMappingRow {
  id: string;
  hris_field: string;
  lms_entity: string;
  lms_field: string;
  is_required: boolean;
  transform_rule?: string | null;
}

const translations = {
  id: {
    pageTitle: "Integrasi HRIS",
    subtitle: "Kelola koneksi, sinkronisasi, log, dan pemetaan data HRIS.",
    apiSubtitle: "Alamat dan kunci akses koneksi ke HRIS.",
    logSubtitle: "Catatan riwayat sinkronisasi HRIS dari server.",
    mappingSubtitle: "Hubungkan field HRIS dengan data LMS.",
    addMapping: "Tambah pemetaan",
    editMapping: "Ubah pemetaan",
    delete: "Hapus",
    yes: "Ya",
    no: "Tidak",
    emptyLogs: "Belum ada riwayat sinkronisasi HRIS.",
    emptyMappings: "Belum ada pemetaan field HRIS.",
    emptyErrors: "Tidak ada kesalahan tercatat.",
    mappingTable: {
      hrisField: "Field HRIS",
      lmsEntity: "Entitas LMS",
      lmsField: "Field LMS",
      transform: "Aturan Transformasi",
      required: "Wajib",
      action: "Aksi",
    },
    logFilters: {
      allTypes: "Semua tipe",
      allStatuses: "Semua status",
    },
    logTable: {
      time: "Waktu",
      type: "Tipe",
      processed: "Diproses",
      failed: "Gagal",
      triggeredBy: "Dipicu oleh",
      status: "Status",
    },
    logStatuses: {
      success: "Berhasil",
      failed: "Gagal",
      partial: "Sebagian",
      running: "Berjalan",
    },
    form: {
      apiUrl: "Alamat API",
      apiKey: "Kunci API",
      timezone: "Zona waktu",
      schedule: "Jadwal sinkronisasi",
      autoSync: "Sinkronisasi otomatis",
      save: "Simpan",
      showApiKey: "Tampilkan kunci API",
      hideApiKey: "Sembunyikan kunci API",
    },
    tabs: {
      sync: "Sinkronisasi",
      apiConfig: "Konfigurasi API",
      log: "Log",
      fieldMapping: "Pemetaan Field",
    },
    lastSync: "Sinkronisasi terakhir",
    syncNow: "Sinkronkan sekarang",
    syncModalTitle: "Picu Sinkronisasi Manual HRIS",
    syncPayloadLabel: "Data Records (JSON array)",
    syncPayloadHint:
      "Wajib: employee_id, full_name, work_email. Opsional: department_id / department_name, position_id / position_name, manager_id (ID eksternal atasan), employee_number, join_date, employment_status, work_location.",
    dataCount: (count: number) => `${count} data`,
    table: {
      time: "Waktu",
      type: "Tipe",
      processed: "Diproses",
      failed: "Gagal",
      skipped: "Dilewati",
      duration: "Durasi",
      status: "Status",
    },
    types: {
      scheduled: "Terjadwal",
      manual: "Manual",
      webhook: "Webhook",
    },
    statuses: {
      success: "Berhasil",
      partial: "Sebagian gagal",
      started: "Berjalan",
      none: "Belum ada",
    },
    errorDetail: "Ringkasan kesalahan terbaru",
    errorTable: {
      time: "Waktu",
      status: "Status",
      message: "Pesan",
    },
    edit: "Ubah",
    saveSuccess: "Perubahan berhasil disimpan.",
    saveFailed: "Gagal menyimpan perubahan.",
    loadFailed: "Gagal memuat data integrasi HRIS.",
    syncTriggered: "Sinkronisasi HRIS berhasil dimasukkan ke antrean.",
    syncFailed: "Gagal memicu sinkronisasi HRIS.",
    invalidJson: "Format JSON records tidak valid.",
    deleted: "Pemetaan berhasil dihapus.",
  },
  en: {
    pageTitle: "HRIS Integration",
    subtitle: "Manage connections, synchronization, logs, and HRIS data field mapping.",
    apiSubtitle: "Connection address and access key to HRIS.",
    logSubtitle: "HRIS synchronization log history from server.",
    mappingSubtitle: "Connect HRIS fields with LMS data.",
    addMapping: "Add mapping",
    editMapping: "Edit mapping",
    delete: "Delete",
    yes: "Yes",
    no: "No",
    emptyLogs: "No HRIS sync history yet.",
    emptyMappings: "No HRIS field mappings yet.",
    emptyErrors: "No errors recorded.",
    mappingTable: {
      hrisField: "HRIS field",
      lmsEntity: "LMS entity",
      lmsField: "LMS field",
      transform: "Transform Rule",
      required: "Required",
      action: "Action",
    },
    logFilters: {
      allTypes: "All types",
      allStatuses: "All statuses",
    },
    logTable: {
      time: "Time",
      type: "Type",
      processed: "Processed",
      failed: "Failed",
      triggeredBy: "Triggered by",
      status: "Status",
    },
    logStatuses: {
      success: "Success",
      failed: "Failed",
      partial: "Partial",
      running: "Running",
    },
    form: {
      apiUrl: "API URL",
      apiKey: "API key",
      timezone: "Timezone",
      schedule: "Sync schedule",
      autoSync: "Auto sync",
      save: "Save",
      showApiKey: "Show API key",
      hideApiKey: "Hide API key",
    },
    tabs: {
      sync: "Synchronization",
      apiConfig: "API Configuration",
      log: "Log",
      fieldMapping: "Field Mapping",
    },
    lastSync: "Last sync",
    syncNow: "Sync now",
    syncModalTitle: "Trigger Manual HRIS Sync",
    syncPayloadLabel: "Records Payload (JSON array)",
    syncPayloadHint:
      "Required: employee_id, full_name, work_email. Optional: department_id / department_name, position_id / position_name, manager_id (external ID of the manager), employee_number, join_date, employment_status, work_location.",
    dataCount: (count: number) => `${count} records`,
    table: {
      time: "Time",
      type: "Type",
      processed: "Processed",
      failed: "Failed",
      skipped: "Skipped",
      duration: "Duration",
      status: "Status",
    },
    types: {
      scheduled: "Scheduled",
      manual: "Manual",
      webhook: "Webhook",
    },
    statuses: {
      success: "Success",
      partial: "Partial failure",
      started: "Running",
      none: "None yet",
    },
    errorDetail: "Recent error summary",
    errorTable: {
      time: "Time",
      status: "Status",
      message: "Message",
    },
    edit: "Edit",
    saveSuccess: "Changes saved successfully.",
    saveFailed: "Failed to save changes.",
    loadFailed: "Failed to load HRIS integration data.",
    syncTriggered: "HRIS synchronization queued successfully.",
    syncFailed: "Failed to trigger HRIS sync.",
    invalidJson: "Invalid JSON format for records.",
    deleted: "Mapping deleted successfully.",
  },
} as const;

export default function SuperadminHrisIntegrationPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [activeTab, setActiveTab] = useState<"sync" | "apiConfig" | "log" | "fieldMapping">("sync");
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("success");

  const [apiUrl, setApiUrl] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [timezone, setTimezone] = useState("Asia/Jakarta");
  const [schedule, setSchedule] = useState("02:00");
  const [autoSync, setAutoSync] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);

  const [logTypeFilter, setLogTypeFilter] = useState("");
  const [logStatusFilter, setLogStatusFilter] = useState("");
  const [syncLogs, setSyncLogs] = useState<SyncLogRow[]>([]);
  const [fieldMappings, setFieldMappings] = useState<FieldMappingRow[]>([]);
  const [loading, setLoading] = useState(false);
  const { locked, run } = useSubmitLock();
  const [deleting, setDeleting] = useState<{ id: string; label: string } | null>(null);

  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [syncRecordsJson, setSyncRecordsJson] = useState(
    JSON.stringify(
      [
        {
          employee_id: "HRIS-SYNC-001",
          employee_number: "EMP-SYNC-001",
          full_name: "Sample Employee",
          work_email: "sample.sync@lms.local",
          department_id: "DEPT-HR",
          department_name: "Sumber Daya Manusia",
          position_id: "POS-HR-MGR",
          position_name: "HR Manager",
          manager_id: "HRIS-0001",
          employment_status: "active",
          join_date: "2024-06-01",
          work_location: "Head Office",
        },
      ],
      null,
      2
    )
  );

  const [mappingModal, setMappingModal] = useState<{
    id?: string;
    hris_field: string;
    lms_entity: string;
    lms_field: string;
    is_required: boolean;
    transform_rule: string;
  } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [logsRes, mappingsRes, settingsRes] = await Promise.all([
        reportService.getHrisSyncLogs(),
        reportService.getFieldMappings(),
        systemService.getSettings().catch(() => ({ data: [] })),
      ]);
      setSyncLogs(logsRes?.data ?? []);
      setFieldMappings(mappingsRes?.data ?? []);

      const settingsMap = new Map<string, string>();
      for (const s of settingsRes?.data ?? []) {
        settingsMap.set(s.key, s.value);
      }
      if (settingsMap.has("hris_api_url")) setApiUrl(settingsMap.get("hris_api_url") || "");
      if (settingsMap.has("hris_api_key")) setApiKey(settingsMap.get("hris_api_key") || "");
      if (settingsMap.has("hris_timezone")) setTimezone(settingsMap.get("hris_timezone") || "Asia/Jakarta");
      if (settingsMap.has("hris_schedule")) setSchedule(settingsMap.get("hris_schedule") || "02:00");
      if (settingsMap.has("hris_auto_sync")) setAutoSync(settingsMap.get("hris_auto_sync") === "true");
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.loadFailed));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSyncSubmit = async () => {
    let records;
    try {
      records = JSON.parse(syncRecordsJson);
      if (!Array.isArray(records) || records.length === 0) throw new Error("empty");
    } catch {
      setNoticeType("warning");
      setNotice(copy.invalidJson);
      return;
    }
    try {
      setLoading(true);
      await reportService.triggerHrisSync({
        records,
        trigger_type: "manual",
        reconcile: false,
      });
      setSyncModalOpen(false);
      setNoticeType("success");
      setNotice(copy.syncTriggered);
      const res = await reportService.getHrisSyncLogs();
      setSyncLogs(res?.data ?? []);
      // Job diproses worker secara asinkron (±1-4 dtk) — muat ulang log lagi setelah jeda
      setTimeout(() => {
        reportService
          .getHrisSyncLogs()
          .then((res2) => setSyncLogs(res2?.data ?? []))
          .catch(() => {});
      }, 4500);
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.syncFailed));
    } finally {
      setLoading(false);
    }
  };

  const handleSaveApiConfig = async () => {
    try {
      setLoading(true);
      await Promise.all([
        systemService.updateSetting("hris_api_url", apiUrl),
        systemService.updateSetting("hris_api_key", apiKey),
        systemService.updateSetting("hris_timezone", timezone || "Asia/Jakarta"),
        systemService.updateSetting("hris_schedule", schedule || "02:00"),
        systemService.updateSetting("hris_auto_sync", autoSync ? "true" : "false"),
      ]);
      setNoticeType("success");
      setNotice(copy.saveSuccess);
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.saveFailed));
    } finally {
      setLoading(false);
    }
  };

  const handleSaveMapping = async () => {
    if (!mappingModal) return;
    try {
      const payload = {
        hris_field: mappingModal.hris_field,
        lms_entity: mappingModal.lms_entity,
        lms_field: mappingModal.lms_field,
        is_required: mappingModal.is_required,
        transform_rule: mappingModal.transform_rule || null,
      };
      if (mappingModal.id) {
        await reportService.updateFieldMapping(mappingModal.id, payload);
      } else {
        await reportService.createFieldMapping(payload);
      }
      setMappingModal(null);
      setNoticeType("success");
      setNotice(copy.saveSuccess);
      const res = await reportService.getFieldMappings();
      setFieldMappings(res?.data ?? []);
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.saveFailed));
    }
  };

  const handleDeleteMapping = async (id: string) => {
    try {
      await reportService.deleteFieldMapping(id);
      setNoticeType("success");
      setNotice(copy.deleted);
      setFieldMappings((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.saveFailed));
    }
  };

  const formatDate = (val?: string) =>
    val ? new Date(val).toLocaleString(locale === "id" ? "id-ID" : "en-GB") : "—";

  const errorLogs = syncLogs.filter((l) => (l.failed_records ?? 0) > 0 || l.status === "failed");

  const logMethodOptions = [...new Set(syncLogs.map((item) => item.trigger_type || "manual"))];
  const logStatusOptions = [...new Set(syncLogs.map((item) => item.status || "unknown"))];

  const filteredLog = syncLogs.filter((item) => {
    const typeVal = item.trigger_type || "manual";
    const statusVal = item.status || "unknown";
    return (!logTypeFilter || typeVal === logTypeFilter) && (!logStatusFilter || statusVal === logStatusFilter);
  });

  const latest = syncLogs[0];

  return (
    <SuperadminShell
      activePage="hris-integration"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <div className="space-y-6">
        <p className="text-sm leading-5 text-text-secondary">
          {activeTab === "apiConfig"
            ? copy.apiSubtitle
            : activeTab === "log"
            ? copy.logSubtitle
            : activeTab === "fieldMapping"
            ? copy.mappingSubtitle
            : copy.subtitle}
        </p>

        {/* Tabs */}
        <div className="border-b border-border-default">
          <nav aria-label="Tabs" className="flex gap-8 overflow-x-auto">
            {(["sync", "apiConfig", "log", "fieldMapping"] as const).map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`whitespace-nowrap border-b-2 pb-3 text-sm font-medium transition-colors ${
                    active
                      ? "border-brand-navy text-brand-navy"
                      : "border-transparent text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {copy.tabs[tab]}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab 1: Sinkronisasi */}
        {activeTab === "sync" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border border-border-default p-5">
              <div>
                <p className="text-base font-semibold text-text-primary">
                  {copy.lastSync}:{" "}
                  {latest
                    ? (latest.status === "completed" || latest.status === "success") && (latest.failed_records ?? 0) === 0
                      ? copy.statuses.success
                      : latest.status === "started"
                        ? copy.statuses.started
                        : copy.statuses.partial
                    : copy.statuses.none}
                </p>
                {latest && (
                  <p className="mt-1 flex flex-wrap gap-4 text-sm text-text-secondary">
                    <span>{formatDate(latest.started_at || latest.created_at)}</span>
                    <span>{copy.dataCount(latest.total_records ?? 0)}</span>
                  </p>
                )}
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={() => setSyncModalOpen(true)}
                className="rounded-sm bg-brand-navy px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-sidebar transition-colors disabled:opacity-50"
              >
                {copy.syncNow}
              </button>
            </div>

            {syncLogs.length === 0 ? (
              <EmptyState message={copy.emptyLogs} />
            ) : (
              <div className="overflow-x-auto border-y border-border-default">
                <table className="w-full min-w-[850px] table-fixed border-collapse text-left text-sm">
                  <colgroup>
                    <col className="w-[22%]" />
                    <col className="w-[14%]" />
                    <col className="w-[12%]" />
                    <col className="w-[11%]" />
                    <col className="w-[13%]" />
                    <col className="w-[14%]" />
                    <col className="w-[14%]" />
                  </colgroup>
                  <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                    <tr>
                      <th className="p-3.5">{copy.table.time}</th>
                      <th className="p-3.5">{copy.table.type}</th>
                      <th className="p-3.5">{copy.table.processed}</th>
                      <th className="p-3.5">{copy.table.failed}</th>
                      <th className="p-3.5">{copy.table.skipped}</th>
                      <th className="p-3.5">{copy.table.duration}</th>
                      <th className="p-3.5">{copy.table.status}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-default">
                    {syncLogs.map((item) => {
                      const typeStr = item.trigger_type || "manual";
                      const durationSec =
                        item.started_at && item.finished_at
                          ? Math.max(
                              0,
                              Math.round(
                                (new Date(item.finished_at).getTime() -
                                  new Date(item.started_at).getTime()) /
                                  1000
                              )
                            )
                          : 0;
                      return (
                        <tr key={item.id} className="hover:bg-surface-selected/50">
                          <td className="p-3.5 text-text-primary">
                            {formatDate(item.started_at || item.created_at)}
                          </td>
                          <td className="p-3.5 text-text-secondary">
                            {copy.types[typeStr as keyof typeof copy.types] ?? typeStr}
                          </td>
                          <td className="p-3.5 text-text-secondary">{item.total_records ?? 0}</td>
                          <td className="p-3.5 text-text-secondary">{item.failed_records ?? 0}</td>
                          <td className="p-3.5 text-text-secondary">{item.skipped_records ?? 0}</td>
                          <td className="p-3.5 text-text-secondary">{durationSec}s</td>
                          <td className="p-3.5">
                            <span
                              className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${
                                (item.status === "completed" || item.status === "success") && (item.failed_records ?? 0) === 0
                                  ? "bg-emerald-50 text-emerald-700"
                                  : item.status === "started"
                                    ? "bg-amber-50 text-amber-700"
                                    : "bg-red-50 text-red-600"
                              }`}
                            >
                              {(item.status === "completed" || item.status === "success") && (item.failed_records ?? 0) === 0
                                ? copy.statuses.success
                                : item.status === "started"
                                  ? copy.statuses.started
                                  : copy.statuses.partial}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div className="border border-border-default p-5">
              <h2 className="text-base font-semibold text-text-primary">{copy.errorDetail}</h2>
              {errorLogs.length === 0 ? (
                <p className="mt-3 text-sm text-text-secondary">{copy.emptyErrors}</p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[600px] table-fixed border-collapse text-left text-sm">
                    <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                      <tr>
                        <th className="p-3.5">{copy.errorTable.time}</th>
                        <th className="p-3.5">{copy.errorTable.status}</th>
                        <th className="p-3.5">{copy.errorTable.message}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-default">
                      {errorLogs.map((item) => (
                        <tr key={item.id}>
                          <td className="p-3.5 text-text-primary">
                            {formatDate(item.started_at || item.created_at)}
                          </td>
                          <td className="p-3.5 text-red-600">{item.status}</td>
                          <td className="p-3.5 text-text-secondary">
                            {typeof item.error_details === "string"
                              ? item.error_details
                              : JSON.stringify(item.error_details ?? {})}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Konfigurasi API */}
        {activeTab === "apiConfig" && (
          <div className="border border-border-default px-6 py-5">
            <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text-primary" htmlFor="api-url">
                  {copy.form.apiUrl}
                </label>
                <input
                  id="api-url"
                  type="text"
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  className="h-11 w-full rounded-sm border border-border-default bg-white px-3.5 text-sm text-text-primary outline-none focus:border-brand-navy"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-text-primary" htmlFor="api-key">
                  {copy.form.apiKey}
                </label>
                <div className="relative">
                  <input
                    id="api-key"
                    type={showApiKey ? "text" : "password"}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    className="h-11 w-full rounded-sm border border-border-default bg-white px-3.5 pr-11 text-sm text-text-primary outline-none focus:border-brand-navy"
                  />
                  <button
                    type="button"
                    aria-label={showApiKey ? copy.form.hideApiKey : copy.form.showApiKey}
                    aria-pressed={showApiKey}
                    onClick={() => setShowApiKey((value) => !value)}
                    className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-text-secondary hover:text-text-primary"
                  >
                    {showApiKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-text-primary" htmlFor="timezone">
                  {copy.form.timezone}
                </label>
                <input
                  id="timezone"
                  type="text"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="h-11 w-full rounded-sm border border-border-default bg-white px-3.5 text-sm text-text-primary outline-none focus:border-brand-navy"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-text-primary" htmlFor="sync-schedule">
                  {copy.form.schedule}
                </label>
                <input
                  id="sync-schedule"
                  type="text"
                  value={schedule}
                  onChange={(e) => setSchedule(e.target.value)}
                  className="h-11 w-full rounded-sm border border-border-default bg-white px-3.5 text-sm text-text-primary outline-none focus:border-brand-navy"
                />
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                role="switch"
                aria-checked={autoSync}
                aria-label={copy.form.autoSync}
                onClick={() => setAutoSync((value) => !value)}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                  autoSync ? "bg-brand-navy" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block size-4 transform rounded-full bg-white transition-transform ${
                    autoSync ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
              <span className="text-sm text-text-primary">{copy.form.autoSync}</span>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => void run(() => handleSaveApiConfig())}
                disabled={loading || locked}
                className="rounded-sm bg-brand-navy px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-sidebar disabled:opacity-50"
              >
                {copy.form.save}
              </button>
            </div>
          </div>
        )}

        {/* Tab 3: Log */}
        {activeTab === "log" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <div className="relative w-full sm:w-56">
                <select
                  aria-label={copy.logFilters.allTypes}
                  value={logTypeFilter}
                  onChange={(e) => setLogTypeFilter(e.target.value)}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                >
                  <option value="">{copy.logFilters.allTypes}</option>
                  {logMethodOptions.map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
              </div>

              <div className="relative w-full sm:w-56">
                <select
                  aria-label={copy.logFilters.allStatuses}
                  value={logStatusFilter}
                  onChange={(e) => setLogStatusFilter(e.target.value)}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                >
                  <option value="">{copy.logFilters.allStatuses}</option>
                  {logStatusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
              </div>

              <FilterTrigger
                fields={[
                  {
                    key: "type",
                    label: copy.logFilters.allTypes,
                    onChange: setLogTypeFilter,
                    options: logMethodOptions,
                    placeholder: copy.logFilters.allTypes,
                    value: logTypeFilter,
                  },
                  {
                    key: "status",
                    label: copy.logFilters.allStatuses,
                    onChange: setLogStatusFilter,
                    options: logStatusOptions,
                    placeholder: copy.logFilters.allStatuses,
                    value: logStatusFilter,
                  },
                ]}
                onReset={() => {
                  setLogTypeFilter("");
                  setLogStatusFilter("");
                }}
              />
            </div>

            {filteredLog.length === 0 ? (
              <EmptyState message={copy.emptyLogs} />
            ) : (
              <div className="overflow-x-auto border-y border-border-default">
                <table className="w-full min-w-[800px] table-fixed border-collapse text-left text-sm">
                  <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                    <tr>
                      <th className="p-3.5">{copy.logTable.time}</th>
                      <th className="p-3.5">{copy.logTable.type}</th>
                      <th className="p-3.5">{copy.logTable.processed}</th>
                      <th className="p-3.5">{copy.logTable.failed}</th>
                      <th className="p-3.5">{copy.logTable.triggeredBy}</th>
                      <th className="p-3.5">{copy.logTable.status}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-default">
                    {filteredLog.map((item) => (
                      <tr key={item.id} className="hover:bg-surface-selected/50">
                        <td className="p-3.5 text-text-primary">
                          {formatDate(item.started_at || item.created_at)}
                        </td>
                        <td className="p-3.5 text-text-secondary">{item.trigger_type || "manual"}</td>
                        <td className="p-3.5 text-text-secondary">{item.total_records ?? 0}</td>
                        <td className="p-3.5 text-text-secondary">{item.failed_records ?? 0}</td>
                        <td className="p-3.5 text-text-secondary">{item.triggered_by?.email || "—"}</td>
                        <td className="p-3.5">
                          <span
                            className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${
                              (item.status === "completed" || item.status === "success") && (item.failed_records ?? 0) === 0
                                ? "bg-emerald-50 text-emerald-700"
                                : item.status === "started"
                                  ? "bg-amber-50 text-amber-700"
                                  : "bg-red-50 text-red-600"
                            }`}
                          >
                            {(item.status === "completed" || item.status === "success") && (item.failed_records ?? 0) === 0
                              ? copy.statuses.success
                              : item.status === "started"
                                ? copy.statuses.started
                                : copy.statuses.partial}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Pemetaan Field */}
        {activeTab === "fieldMapping" && (
          <div className="space-y-4">
            <div>
              <button
                type="button"
                onClick={() =>
                  setMappingModal({
                    hris_field: "",
                    lms_entity: "employee",
                    lms_field: "",
                    is_required: false,
                    transform_rule: "",
                  })
                }
                className="rounded-sm bg-brand-navy px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-sidebar transition-colors"
              >
                {copy.addMapping}
              </button>
            </div>

            {fieldMappings.length === 0 ? (
              <EmptyState message={copy.emptyMappings} />
            ) : (
              <div className="overflow-x-auto border-y border-border-default">
                <table className="w-full min-w-[850px] table-fixed border-collapse text-left text-sm">
                  <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                    <tr>
                      <th className="p-3.5">{copy.mappingTable.hrisField}</th>
                      <th className="p-3.5">{copy.mappingTable.lmsEntity}</th>
                      <th className="p-3.5">{copy.mappingTable.lmsField}</th>
                      <th className="p-3.5">{copy.mappingTable.transform}</th>
                      <th className="p-3.5">{copy.mappingTable.required}</th>
                      <th className="p-3.5">{copy.mappingTable.action}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-default">
                    {fieldMappings.map((item) => (
                      <tr key={item.id} className="hover:bg-surface-selected/50">
                        <td className="p-3.5 font-semibold text-text-primary">{item.hris_field}</td>
                        <td className="p-3.5 text-text-secondary">{item.lms_entity}</td>
                        <td className="p-3.5 text-text-secondary">{item.lms_field}</td>
                        <td className="p-3.5 text-text-secondary">{item.transform_rule || "—"}</td>
                        <td className="p-3.5 text-text-secondary">{item.is_required ? copy.yes : copy.no}</td>
                        <td className="p-3.5 space-x-3">
                          <button
                            type="button"
                            onClick={() =>
                              setMappingModal({
                                id: item.id,
                                hris_field: item.hris_field,
                                lms_entity: item.lms_entity,
                                lms_field: item.lms_field,
                                is_required: !!item.is_required,
                                transform_rule: item.transform_rule || "",
                              })
                            }
                            className="text-action-link hover:underline"
                          >
                            {copy.edit}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleting({ id: item.id, label: item.hris_field })}
                            className="text-red-600 hover:underline"
                          >
                            {copy.delete}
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

        {syncModalOpen && (
          <ModalForm
            title={copy.syncModalTitle}
            isOpen={syncModalOpen}
            onClose={() => setSyncModalOpen(false)}
            onSubmit={handleSyncSubmit}
          >
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">
                {copy.syncPayloadLabel}
              </label>
              <textarea
                rows={8}
                value={syncRecordsJson}
                onChange={(e) => setSyncRecordsJson(e.target.value)}
                className="w-full rounded-sm border border-border-default p-3 font-mono text-xs outline-none focus:border-brand-navy"
              />
              <p className="mt-2 text-xs leading-5 text-text-secondary">{copy.syncPayloadHint}</p>
            </div>
          </ModalForm>
        )}

        {mappingModal && (
          <ModalForm
            title={mappingModal.id ? copy.editMapping : copy.addMapping}
            isOpen={!!mappingModal}
            onClose={() => setMappingModal(null)}
            onSubmit={handleSaveMapping}
          >
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">
                {copy.mappingTable.hrisField}
              </label>
              <input
                type="text"
                value={mappingModal.hris_field}
                onChange={(e) => setMappingModal({ ...mappingModal, hris_field: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">
                {copy.mappingTable.lmsEntity}
              </label>
              <input
                type="text"
                value={mappingModal.lms_entity}
                onChange={(e) => setMappingModal({ ...mappingModal, lms_entity: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">
                {copy.mappingTable.lmsField}
              </label>
              <input
                type="text"
                value={mappingModal.lms_field}
                onChange={(e) => setMappingModal({ ...mappingModal, lms_field: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">
                {copy.mappingTable.transform}
              </label>
              <input
                type="text"
                value={mappingModal.transform_rule}
                onChange={(e) => setMappingModal({ ...mappingModal, transform_rule: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy"
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-text-primary">
              <input
                type="checkbox"
                checked={mappingModal.is_required}
                onChange={(e) => setMappingModal({ ...mappingModal, is_required: e.target.checked })}
              />
              {copy.mappingTable.required}
            </label>
          </ModalForm>
        )}

        {notice && <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />}
        {deleting && (
          <ConfirmModal
            danger
            itemLabel={deleting.label}
            onConfirm={() => handleDeleteMapping(deleting.id)}
            onClose={() => setDeleting(null)}
          />
        )}
      </div>
    </SuperadminShell>
  );
}
