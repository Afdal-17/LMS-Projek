"use client";

import { useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { ChevronDown, Eye, EyeOff } from "lucide-react";
import { Toast } from "@/components/ui/toast";

const translations = {
  id: {
    pageTitle: "Integrasi HRIS",
    subtitle: "Kelola koneksi, sinkronisasi, log, dan pemetaan data HRIS.",
    apiSubtitle: "Alamat dan kunci akses koneksi ke HRIS.",
    logSubtitle: "Catatan setiap permintaan ke HRIS.",
    mappingSubtitle: "Hubungkan field HRIS dengan data LMS.",
    addMapping: "Tambah pemetaan",
    mappingTable: {
      hrisField: "Field HRIS",
      lmsField: "Field LMS",
      sampleValue: "Contoh nilai",
      required: "Wajib",
      action: "Aksi",
    },
    logFilters: {
      allTypes: "Semua tipe",
      allStatuses: "Semua status",
    },
    logTable: {
      time: "Waktu",
      endpoint: "Endpoint",
      method: "Metode",
      responseCode: "Kode respons",
      duration: "Durasi",
      status: "Status",
    },
    logStatuses: {
      success: "Berhasil",
      failed: "Gagal",
      accepted: "Diterima",
    },
    form: {
      apiUrl: "Alamat API",
      apiKey: "Kunci API",
      timezone: "Zona waktu",
      schedule: "Jadwal sinkronisasi",
      autoSync: "Sinkronisasi otomatis",
      testConnection: "Uji koneksi",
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
    },
    statuses: {
      success: "Berhasil",
      partial: "Sebagian gagal",
    },
    errorDetail: "Detail kesalahan",
    errorTable: {
      employeeId: "Employee ID",
      field: "Field",
      message: "Pesan",
    },
    notice: (action: string) => `Aksi "${action}" belum terhubung ke backend.`,
    edit: "Ubah",
  },
  en: {
    pageTitle: "HRIS Integration",
    subtitle: "Manage connections, synchronization, logs, and HRIS data field mapping.",
    apiSubtitle: "Connection address and access key to HRIS.",
    logSubtitle: "Logs of every request made to HRIS.",
    mappingSubtitle: "Connect HRIS fields with LMS data.",
    addMapping: "Add mapping",
    mappingTable: {
      hrisField: "HRIS field",
      lmsField: "LMS field",
      sampleValue: "Sample value",
      required: "Required",
      action: "Action",
    },
    logFilters: {
      allTypes: "All types",
      allStatuses: "All statuses",
    },
    logTable: {
      time: "Time",
      endpoint: "Endpoint",
      method: "Method",
      responseCode: "Response code",
      duration: "Duration",
      status: "Status",
    },
    logStatuses: {
      success: "Success",
      failed: "Failed",
      accepted: "Accepted",
    },
    form: {
      apiUrl: "API URL",
      apiKey: "API key",
      timezone: "Time zone",
      schedule: "Sync schedule",
      autoSync: "Automatic synchronization",
      testConnection: "Test connection",
      save: "Save",
      showApiKey: "Show API key",
      hideApiKey: "Hide API key",
    },
    tabs: {
      sync: "Synchronization",
      apiConfig: "API Configuration",
      log: "Logs",
      fieldMapping: "Field Mapping",
    },
    lastSync: "Last synchronization",
    syncNow: "Sync now",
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
    },
    statuses: {
      success: "Success",
      partial: "Partial failed",
    },
    errorDetail: "Error details",
    errorTable: {
      employeeId: "Employee ID",
      field: "Field",
      message: "Message",
    },
    notice: (action: string) => `Action "${action}" is not connected to backend yet.`,
    edit: "Edit",
  },
} as const;

const syncHistoryData = [
  { time: "02 Des 2026 06:00", type: "Terjadwal", processed: 98, failed: 0, skipped: 0, duration: "42 detik", status: "Berhasil" },
  { time: "01 Des 2026 06:00", type: "Terjadwal", processed: 96, failed: 0, skipped: 2, duration: "45 detik", status: "Berhasil" },
  { time: "30 Nov 2026 14:35", type: "Manual", processed: 95, failed: 3, skipped: 0, duration: "53 detik", status: "Sebagian gagal" },
  { time: "30 Nov 2026 06:00", type: "Terjadwal", processed: 97, failed: 0, skipped: 1, duration: "40 detik", status: "Berhasil" },
  { time: "29 Nov 2026 06:00", type: "Terjadwal", processed: 98, failed: 0, skipped: 0, duration: "41 detik", status: "Berhasil" },
];

const errorDetailsData = [
  { employeeId: "KRY-0142", field: "Email kerja", message: "Alamat email tidak valid." },
  { employeeId: "KRY-0218", field: "Departemen", message: "Departemen tidak ditemukan." },
  { employeeId: "KRY-0306", field: "Jabatan", message: "Jabatan belum dipetakan." },
];

const logData = [
  { time: "18 Agustus 2026, 09.18.42", endpoint: "/api/karyawan", method: "GET", code: 200, duration: "248 md", status: "Berhasil" },
  { time: "18 Agustus 2026, 09.18.41", endpoint: "/api/departemen", method: "GET", code: 200, duration: "172 md", status: "Berhasil" },
  { time: "18 Agustus 2026, 09.18.38", endpoint: "/api/jabatan", method: "GET", code: 503, duration: "1,2 dtk", status: "Gagal" },
  { time: "18 Agustus 2026, 08.45.12", endpoint: "/api/sinkronisasi", method: "POST", code: 202, duration: "316 md", status: "Diterima" },
  { time: "18 Agustus 2026, 08.43.56", endpoint: "/api/koneksi", method: "GET", code: 200, duration: "98 md", status: "Berhasil" },
];

const fieldMappingData = [
  { hrisField: "employee_id", lmsField: "ID karyawan", sample: "KRY-00124", required: "Ya" },
  { hrisField: "full_name", lmsField: "Nama lengkap", sample: "Rina Wibowo", required: "Ya" },
  { hrisField: "work_email", lmsField: "Email kerja", sample: "rina@example.com", required: "Ya" },
  { hrisField: "department_code", lmsField: "Kode departemen", sample: "OPS", required: "Ya" },
  { hrisField: "job_title", lmsField: "Jabatan", sample: "Analis Operasional", required: "Tidak" },
];

export default function SuperadminHrisIntegrationPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [activeTab, setActiveTab] = useState<"sync" | "apiConfig" | "log" | "fieldMapping">("sync");
  const [notice, setNotice] = useState("");
  const [apiUrl, setApiUrl] = useState("https://hris.contoh.id/api");
  const [apiKey, setApiKey] = useState("hris_live_9f2c4b81d6");
  const [timezone, setTimezone] = useState("WIB (UTC+7)");
  const [schedule, setSchedule] = useState("Setiap hari pukul 02.00");
  const [autoSync, setAutoSync] = useState(true);
  const [showApiKey, setShowApiKey] = useState(false);
  const [logTypeFilter, setLogTypeFilter] = useState("");
  const [logStatusFilter, setLogStatusFilter] = useState("");

  const filteredLog = logData.filter(
    (item) =>
      (!logTypeFilter || item.method === logTypeFilter) &&
      (!logStatusFilter || item.status === logStatusFilter),
  );

  const logMethodOptions = [...new Set(logData.map((item) => item.method))];
  const logStatusOptions = [...new Set(logData.map((item) => item.status))];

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
          <nav aria-label="Tabs" className="flex gap-8">
            {(["sync", "apiConfig", "log", "fieldMapping"] as const).map((tab) => {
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

        {/* Tab 1: Sinkronisasi */}
        {activeTab === "sync" && (
          <div className="space-y-6">
            {/* Kartu status sinkronisasi */}
            <div className="flex flex-col gap-4 border border-border-default px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
                <span className="font-semibold text-text-primary">
                  {copy.lastSync}: {copy.statuses.success}
                </span>
                <span className="text-text-secondary">02 Des 2026 06:00</span>
                <span className="text-text-secondary">{copy.dataCount(98)}</span>
              </div>
              <button
                type="button"
                onClick={() => setNotice(copy.notice(copy.syncNow))}
                className="rounded-sm bg-brand-navy px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-sidebar transition-colors"
              >
                {copy.syncNow}
              </button>
            </div>

            {/* Riwayat sinkronisasi */}
            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[850px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[20%]" />
                  <col className="w-[14%]" />
                  <col className="w-[13%]" />
                  <col className="w-[11%]" />
                  <col className="w-[13%]" />
                  <col className="w-[15%]" />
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
                  {syncHistoryData.map((item) => (
                    <tr key={item.time} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 text-text-primary">{item.time}</td>
                      <td className="p-3.5 text-text-secondary">
                        {item.type === "Terjadwal" ? copy.types.scheduled : copy.types.manual}
                      </td>
                      <td className="p-3.5 text-text-secondary">{item.processed}</td>
                      <td className="p-3.5 text-text-secondary">{item.failed}</td>
                      <td className="p-3.5 text-text-secondary">{item.skipped}</td>
                      <td className="p-3.5 text-text-secondary">{item.duration}</td>
                      <td className="p-3.5">
                        <span
                          className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${
                            item.status === "Berhasil"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          {item.status === "Berhasil"
                            ? copy.statuses.success
                            : copy.statuses.partial}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Detail kesalahan */}
            <div className="border border-border-default p-5">
              <h2 className="text-base font-semibold text-text-primary">{copy.errorDetail}</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[600px] table-fixed border-collapse text-left text-sm">
                  <colgroup>
                    <col className="w-[24%]" />
                    <col className="w-[28%]" />
                    <col className="w-[48%]" />
                  </colgroup>
                  <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                    <tr>
                      <th className="p-3.5">{copy.errorTable.employeeId}</th>
                      <th className="p-3.5">{copy.errorTable.field}</th>
                      <th className="p-3.5">{copy.errorTable.message}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-default">
                    {errorDetailsData.map((item) => (
                      <tr key={item.employeeId} className="hover:bg-surface-selected/50">
                        <td className="p-3.5 text-text-primary">{item.employeeId}</td>
                        <td className="p-3.5 text-text-secondary">{item.field}</td>
                        <td className="p-3.5 text-text-secondary">{item.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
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
                    {showApiKey ? (
                      <EyeOff aria-hidden="true" className="size-4" />
                    ) : (
                      <Eye aria-hidden="true" className="size-4" />
                    )}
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
                  aria-hidden="true"
                  className={`inline-block size-4 transform rounded-full bg-white transition-transform ${
                    autoSync ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
              <span className="text-sm text-text-primary">{copy.form.autoSync}</span>
            </div>

            <div className="mt-6 border-t border-border-default pt-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => setNotice(copy.notice(copy.form.testConnection))}
                  className="rounded-sm border border-border-default bg-white px-5 py-2.5 text-sm font-medium text-text-primary hover:bg-surface-selected transition-colors"
                >
                  {copy.form.testConnection}
                </button>
                <button
                  type="button"
                  onClick={() => setNotice(copy.notice(copy.form.save))}
                  className="rounded-sm bg-brand-navy px-6 py-2.5 text-sm font-medium text-white hover:bg-brand-sidebar transition-colors"
                >
                  {copy.form.save}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Log */}
        {activeTab === "log" && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-64">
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
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
              </div>

              <div className="relative w-full sm:w-64">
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
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
              </div>

              <FilterTrigger
                fields={[
                  { key: "type", label: copy.logFilters.allTypes, onChange: setLogTypeFilter, options: logMethodOptions, placeholder: copy.logFilters.allTypes, value: logTypeFilter },
                  { key: "status", label: copy.logFilters.allStatuses, onChange: setLogStatusFilter, options: logStatusOptions, placeholder: copy.logFilters.allStatuses, value: logStatusFilter },
                ]}
                onReset={() => {
                  setLogTypeFilter("");
                  setLogStatusFilter("");
                }}
              />
            </div>

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[26%]" />
                  <col className="w-[24%]" />
                  <col className="w-[12%]" />
                  <col className="w-[14%]" />
                  <col className="w-[12%]" />
                  <col className="w-[12%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.logTable.time}</th>
                    <th className="p-3.5">{copy.logTable.endpoint}</th>
                    <th className="p-3.5">{copy.logTable.method}</th>
                    <th className="p-3.5">{copy.logTable.responseCode}</th>
                    <th className="p-3.5">{copy.logTable.duration}</th>
                    <th className="p-3.5">{copy.logTable.status}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {filteredLog.map((item) => (
                    <tr key={`${item.time}-${item.endpoint}`} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 text-text-primary">{item.time}</td>
                      <td className="p-3.5 font-mono text-xs text-text-secondary">{item.endpoint}</td>
                      <td className="p-3.5 font-semibold text-text-secondary">{item.method}</td>
                      <td className="p-3.5 text-text-secondary">{item.code}</td>
                      <td className="p-3.5 text-text-secondary">{item.duration}</td>
                      <td className="p-3.5">
                        <span
                          className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${
                            item.status === "Berhasil"
                              ? "bg-emerald-50 text-emerald-700"
                              : item.status === "Gagal"
                              ? "bg-red-50 text-red-600"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {item.status === "Berhasil"
                            ? copy.logStatuses.success
                            : item.status === "Gagal"
                            ? copy.logStatuses.failed
                            : copy.logStatuses.accepted}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Pemetaan Field */}
        {activeTab === "fieldMapping" && (
          <div className="space-y-4">
            <div>
              <button
                type="button"
                onClick={() => setNotice(copy.notice(copy.addMapping))}
                className="rounded-sm bg-brand-navy px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-sidebar transition-colors"
              >
                {copy.addMapping}
              </button>
            </div>

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[26%]" />
                  <col className="w-[26%]" />
                  <col className="w-[24%]" />
                  <col className="w-[12%]" />
                  <col className="w-[12%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.mappingTable.hrisField}</th>
                    <th className="p-3.5">{copy.mappingTable.lmsField}</th>
                    <th className="p-3.5">{copy.mappingTable.sampleValue}</th>
                    <th className="p-3.5">{copy.mappingTable.required}</th>
                    <th className="p-3.5">{copy.mappingTable.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {fieldMappingData.map((item) => (
                    <tr key={item.hrisField} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 font-semibold text-text-primary">{item.hrisField}</td>
                      <td className="p-3.5 text-text-secondary">{item.lmsField}</td>
                      <td className="p-3.5 text-text-secondary">{item.sample}</td>
                      <td className="p-3.5 text-text-secondary">{item.required}</td>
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
          </div>
        )}

        {/* Tab lainnya */}
        {activeTab !== "sync" &&
          activeTab !== "apiConfig" &&
          activeTab !== "log" &&
          activeTab !== "fieldMapping" && (
          <div className="border border-border-default p-8 text-center text-sm text-text-secondary">
            Tab {copy.tabs[activeTab]} siap dikonfigurasi.
          </div>
        )}

        {notice && <Toast message={notice} type="warning" onClose={() => setNotice("")} />}
      </div>
    </SuperadminShell>
  );
}
