"use client";

import { useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { Toast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-error-state";

type TabId = "localization" | "notification" | "storage" | "configuration";

const translations = {
  id: {
    pageTitle: "Sistem",
    tabs: {
      localization: "Lokalisasi",
      notification: "Notifikasi",
      storage: "Penyimpanan",
      configuration: "Konfigurasi",
    },
    subtitles: {
      localization: "Pengaturan bahasa, zona waktu, dan format tanggal.",
      notification: "Atur kapan dan ke mana notifikasi dikirim.",
      storage: "Kapasitas dan batas unggahan file.",
      configuration: "Pengaturan umum sistem.",
    },
    labels: {
      defaultLanguage: "Bahasa default",
      timezone: "Zona waktu",
      dateFormat: "Format tanggal",
      numberFormat: "Format angka",
      fileSizeLimit: "Batas ukuran file",
      allowedFormats: "Format yang diizinkan",
      totalCapacity: "Kapasitas total",
      logRetention: "Masa simpan log",
      appName: "Nama aplikasi",
      senderEmail: "Email pengirim",
      sessionLimit: "Batas sesi (menit)",
      maintenanceMode: "Mode pemeliharaan",
    },
    save: "Simpan",
    channelLabel: "Kanal",
    allChannels: "Semua kanal",
    table: {
      type: "Jenis notifikasi",
      channel: "Kanal",
      recipient: "Penerima",
      status: "Status",
      action: "Aksi",
    },
    statusActive: "Aktif",
    statusInactive: "Nonaktif",
    edit: "Ubah",
    close: "Tutup",
    notice: (action: string) => `Aksi "${action}" belum terhubung ke backend.`,
  },
  en: {
    pageTitle: "System",
    tabs: {
      localization: "Localization",
      notification: "Notifications",
      storage: "Storage",
      configuration: "Configuration",
    },
    subtitles: {
      localization: "Language, time zone, and date format settings.",
      notification: "Set when and where notifications are sent.",
      storage: "Storage capacity and file upload limits.",
      configuration: "General system settings.",
    },
    labels: {
      defaultLanguage: "Default language",
      timezone: "Time zone",
      dateFormat: "Date format",
      numberFormat: "Number format",
      fileSizeLimit: "File size limit",
      allowedFormats: "Allowed formats",
      totalCapacity: "Total capacity",
      logRetention: "Log retention",
      appName: "App name",
      senderEmail: "Sender email",
      sessionLimit: "Session limit (minutes)",
      maintenanceMode: "Maintenance mode",
    },
    save: "Save",
    channelLabel: "Channel",
    allChannels: "All channels",
    table: {
      type: "Notification type",
      channel: "Channel",
      recipient: "Recipients",
      status: "Status",
      action: "Action",
    },
    statusActive: "Active",
    statusInactive: "Inactive",
    edit: "Edit",
    close: "Close",
    notice: (action: string) => `Action "${action}" is not connected to backend yet.`,
  },
};

const notificationRows = [
  { type: "Penugasan pelatihan", channel: "Email", recipient: "Karyawan yang ditugaskan", active: true },
  { type: "Pengingat tenggat pelatihan", channel: "Dalam aplikasi", recipient: "Karyawan yang ditugaskan", active: true },
  { type: "Pembaruan SOP", channel: "Email", recipient: "Karyawan terkait", active: true },
  { type: "Hasil asesmen tersedia", channel: "Dalam aplikasi", recipient: "Peserta asesmen", active: true },
  { type: "Pengingat masa berlaku sertifikat", channel: "Email", recipient: "Pemegang sertifikat", active: false },
];

const channelOptions = [...new Set(notificationRows.map((row) => row.channel))];

type FieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
};

function Field({ id, label, onChange, value }: FieldProps) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-text-primary" htmlFor={id}>
        {label}
      </label>
      <input
        className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-primary outline-none focus:border-brand-navy"
        id={id}
        onChange={(event) => onChange(event.target.value)}
        value={value}
      />
    </div>
  );
}

export default function SuperadminSystemPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [activeTab, setActiveTab] = useState<TabId>("localization");
  const [channelFilter, setChannelFilter] = useState("");
  const [notice, setNotice] = useState("");

  const [localization, setLocalization] = useState({
    language: "Bahasa Indonesia",
    timezone: "WIB (UTC+7)",
    dateFormat: "31 Desember 2026",
    numberFormat: "1.234,56",
  });

  const [storage, setStorage] = useState({
    fileSize: "25 MB",
    allowedFormats: "PDF, JPG, PNG, MP4",
    totalCapacity: "100 GB",
    logRetention: "90 hari",
  });

  const [config, setConfig] = useState({
    appName: "LMS Perusahaan",
    senderEmail: "notifikasi@example.com",
    sessionLimit: "30",
    maintenance: "Nonaktif",
  });

  const filteredNotificationRows = notificationRows.filter(
    (row) => !channelFilter || row.channel === channelFilter,
  );

  const saveButton = (
    <button
      className="mt-6 rounded-sm bg-brand-navy px-6 py-2.5 text-sm font-medium text-white hover:bg-brand-sidebar transition-colors"
      onClick={() => setNotice(copy.notice(copy.save))}
      type="button"
    >
      {copy.save}
    </button>
  );

  return (
    <SuperadminShell
      activePage="system"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <div className="space-y-6">
        <p className="text-sm leading-5 text-text-secondary">{copy.subtitles[activeTab]}</p>

        {/* Tabs */}
        <div className="border-b border-border-default">
          <nav aria-label="Tabs" className="flex gap-8">
            {(Object.keys(copy.tabs) as TabId[]).map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab);
                    setNotice("");
                  }}
                  className={`relative whitespace-nowrap pb-3 text-sm font-medium transition-colors ${
                    isActive ? "text-text-primary" : "text-text-secondary hover:text-text-primary"
                  }`}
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

        {/* Konten per tab */}
        {activeTab === "localization" ? (
          <div className="rounded-md border border-border-default p-6">
            <div className="grid gap-7 sm:grid-cols-2">
              <Field
                id="localization-language"
                label={copy.labels.defaultLanguage}
                onChange={(value) => setLocalization({ ...localization, language: value })}
                value={localization.language}
              />
              <Field
                id="localization-timezone"
                label={copy.labels.timezone}
                onChange={(value) => setLocalization({ ...localization, timezone: value })}
                value={localization.timezone}
              />
              <Field
                id="localization-date"
                label={copy.labels.dateFormat}
                onChange={(value) => setLocalization({ ...localization, dateFormat: value })}
                value={localization.dateFormat}
              />
              <Field
                id="localization-number"
                label={copy.labels.numberFormat}
                onChange={(value) => setLocalization({ ...localization, numberFormat: value })}
                value={localization.numberFormat}
              />
            </div>
            {saveButton}
          </div>
        ) : activeTab === "notification" ? (
          <div className="space-y-6">
            <div>
              <label
                className="mb-2 block text-sm font-medium text-text-primary"
                htmlFor="notification-channel"
              >
                {copy.channelLabel}
              </label>
              <select
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-secondary outline-none focus:border-brand-navy sm:w-48"
                id="notification-channel"
                onChange={(event) => setChannelFilter(event.target.value)}
                value={channelFilter}
              >
                <option value="">{copy.allChannels}</option>
                {channelOptions.map((channel) => (
                  <option key={channel} value={channel}>
                    {channel}
                  </option>
                ))}
              </select>
            </div>

            <FilterTrigger
              fields={[
                { key: "channel", label: copy.channelLabel, onChange: setChannelFilter, options: channelOptions, placeholder: copy.allChannels, value: channelFilter },
              ]}
              onReset={() => setChannelFilter("")}
            />

            {filteredNotificationRows.length === 0 ? (
              <EmptyState />
            ) : (
            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[850px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[30%]" />
                  <col className="w-[14%]" />
                  <col className="w-[26%]" />
                  <col className="w-[15%]" />
                  <col className="w-[15%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.table.type}</th>
                    <th className="p-3.5">{copy.table.channel}</th>
                    <th className="p-3.5">{copy.table.recipient}</th>
                    <th className="p-3.5">{copy.table.status}</th>
                    <th className="p-3.5">{copy.table.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {filteredNotificationRows.map((row) => (
                    <tr className="hover:bg-surface-selected/50" key={row.type}>
                      <td className="p-3.5 font-semibold text-text-primary">{row.type}</td>
                      <td className="p-3.5 text-text-secondary">{row.channel}</td>
                      <td className="p-3.5 text-text-secondary">{row.recipient}</td>
                      <td className="p-3.5">
                        <span
                          className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${
                            row.active ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {row.active ? copy.statusActive : copy.statusInactive}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <button
                          className="text-[#2563EB] hover:opacity-80"
                          onClick={() => setNotice(copy.notice(copy.edit))}
                          type="button"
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
          </div>
        ) : activeTab === "storage" ? (
          <div>
            <div className="grid gap-7 sm:grid-cols-2">
              <Field
                id="storage-file-size"
                label={copy.labels.fileSizeLimit}
                onChange={(value) => setStorage({ ...storage, fileSize: value })}
                value={storage.fileSize}
              />
              <Field
                id="storage-allowed-formats"
                label={copy.labels.allowedFormats}
                onChange={(value) => setStorage({ ...storage, allowedFormats: value })}
                value={storage.allowedFormats}
              />
              <Field
                id="storage-total-capacity"
                label={copy.labels.totalCapacity}
                onChange={(value) => setStorage({ ...storage, totalCapacity: value })}
                value={storage.totalCapacity}
              />
              <Field
                id="storage-log-retention"
                label={copy.labels.logRetention}
                onChange={(value) => setStorage({ ...storage, logRetention: value })}
                value={storage.logRetention}
              />
            </div>
            {saveButton}
          </div>
        ) : (
          <div className="rounded-md border border-border-default p-6">
            <div className="grid gap-7 sm:grid-cols-2">
              <Field
                id="config-app-name"
                label={copy.labels.appName}
                onChange={(value) => setConfig({ ...config, appName: value })}
                value={config.appName}
              />
              <Field
                id="config-sender-email"
                label={copy.labels.senderEmail}
                onChange={(value) => setConfig({ ...config, senderEmail: value })}
                value={config.senderEmail}
              />
              <Field
                id="config-session-limit"
                label={copy.labels.sessionLimit}
                onChange={(value) => setConfig({ ...config, sessionLimit: value })}
                value={config.sessionLimit}
              />
              <Field
                id="config-maintenance"
                label={copy.labels.maintenanceMode}
                onChange={(value) => setConfig({ ...config, maintenance: value })}
                value={config.maintenance}
              />
            </div>
            {saveButton}
          </div>
        )}

        {notice && <Toast message={notice} type="warning" onClose={() => setNotice("")} />}
      </div>
    </SuperadminShell>
  );
}
