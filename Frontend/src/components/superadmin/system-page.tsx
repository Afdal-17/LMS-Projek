"use client";

import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { ModalForm } from "@/components/ui/modal-form";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { systemService } from "@/lib/systemService";
import { reportService } from "@/lib/reportService";
import { getApiErrorMessage } from "@/lib/api";
import { useSubmitLock } from "@/lib/useSubmitLock";

type TabKey = "localization" | "notification" | "storage" | "sso" | "audit" | "settings";

interface SettingRow {
  key: string;
  value: string;
  description?: string | null;
  updated_at?: string;
}

interface AuditRow {
  id: string;
  event_category: string;
  action: string;
  entity_type?: string;
  created_at?: string;
  actor?: { email?: string } | null;
}

type ChannelKey = "email" | "inapp";

interface NotificationRule {
  id: string;
  type_key: string;
  channel: ChannelKey;
  recipient_key: string;
  active: boolean;
}

const RULES_SETTING_KEY = "notification.rules";

const defaultRules: NotificationRule[] = [
  { id: "assignment", type_key: "assignment", channel: "email", recipient_key: "assigned", active: true },
  { id: "deadline", type_key: "deadline", channel: "inapp", recipient_key: "assigned", active: true },
  { id: "sop", type_key: "sop", channel: "email", recipient_key: "related", active: true },
  { id: "assessment", type_key: "assessment", channel: "inapp", recipient_key: "participants", active: true },
  { id: "certificate", type_key: "certificate", channel: "email", recipient_key: "holders", active: false },
];

const translations = {
  id: {
    pageTitle: "Sistem",
    subtitle: "Kelola lokalisasi, notifikasi, penyimpanan, konfigurasi, dan tinjau catatan audit trail.",
    tabs: {
      localization: "Lokalisasi",
      notification: "Notifikasi",
      storage: "Penyimpanan",
      sso: "SSO Perusahaan",
      audit: "Log Audit",
      settings: "Konfigurasi",
    },
    locSubtitle: "Pengaturan bahasa, zona waktu, dan format tanggal.",
    locFields: { language: "Bahasa default", timezone: "Zona waktu", dateFormat: "Format tanggal", numberFormat: "Format angka" },
    languages: { id: "Bahasa Indonesia", en: "English" },
    timezones: ["WIB (UTC+7)", "WITA (UTC+8)", "WIT (UTC+9)", "UTC"],
    save: "Simpan",
    storSubtitle: "Kapasitas dan batas unggahan file.",
    storFields: {
      maxFileSize: "Batas ukuran file",
      allowedFormats: "Format yang diizinkan",
      totalCapacity: "Kapasitas total",
      logRetention: "Masa simpan log",
    },
    notifSubtitle: "Atur kapan dan ke mana notifikasi dikirim.",
    channel: "Kanal",
    allChannels: "Semua kanal",
    channels: { email: "Email", inapp: "Dalam aplikasi" },
    notifCols: { type: "Jenis notifikasi", channel: "Kanal", recipient: "Penerima", status: "Status", action: "Aksi" },
    notifTypes: {
      assignment: "Penugasan pelatihan",
      deadline: "Pengingat tenggat pelatihan",
      sop: "Pembaruan SOP",
      assessment: "Hasil asesmen tersedia",
      certificate: "Pengingat masa berlaku sertifikat",
    },
    recipients: {
      assigned: "Karyawan yang ditugaskan",
      related: "Karyawan terkait",
      participants: "Peserta asesmen",
      holders: "Pemegang sertifikat",
    },
    active: "Aktif",
    inactive: "Nonaktif",
    edit: "Ubah",
    editRule: "Ubah Aturan Notifikasi",
    fieldChannel: "Kanal",
    fieldRecipient: "Penerima",
    fieldStatus: "Status",
    add: "Tambah / Ubah Konfigurasi",
    key: "Kunci",
    value: "Nilai",
    desc: "Deskripsi",
    action: "Aksi",
    emptySettings: "Belum ada pengaturan sistem tersimpan.",
    emptyAudit: "Belum ada catatan audit log.",
    emptyNotif: "Belum ada aturan notifikasi.",
    loading: "Memuat data sistem...",
    saved: "Pengaturan berhasil disimpan.",
    failed: "Gagal memproses pengaturan sistem.",
    ssoSubtitle: "Konfigurasi Single Sign-On (OIDC / OAuth2) untuk masuk menggunakan akun perusahaan.",
    ssoFields: {
      enabled: "Aktifkan SSO Perusahaan",
      providerName: "Nama Provider",
      clientId: "Client ID",
      clientSecret: "Client Secret",
      authorizeUrl: "Authorize URL",
      tokenUrl: "Token URL",
      userinfoUrl: "UserInfo URL",
      scopes: "Scopes",
      callbackUri: "Callback / Redirect URI (salin ke IdP Anda)",
    },
    ssoPresets: "Preset cepat:",
    ssoPresetGoogle: "Google Workspace",
    ssoPresetMicrosoft: "Microsoft Entra ID",
  },
  en: {
    pageTitle: "System",
    subtitle: "Manage localization, notifications, storage, configuration, and inspect audit trail records.",
    tabs: {
      localization: "Localization",
      notification: "Notifications",
      storage: "Storage",
      sso: "Company SSO",
      audit: "Audit Log",
      settings: "Settings",
    },
    locSubtitle: "Language, time zone, and date format settings.",
    locFields: { language: "Default language", timezone: "Time zone", dateFormat: "Date format", numberFormat: "Number format" },
    languages: { id: "Bahasa Indonesia", en: "English" },
    timezones: ["WIB (UTC+7)", "WITA (UTC+8)", "WIT (UTC+9)", "UTC"],
    save: "Save",
    storSubtitle: "Storage capacity and file upload limits.",
    storFields: {
      maxFileSize: "File size limit",
      allowedFormats: "Allowed formats",
      totalCapacity: "Total capacity",
      logRetention: "Log retention",
    },
    notifSubtitle: "Set when and where notifications are sent.",
    channel: "Channel",
    allChannels: "All channels",
    channels: { email: "Email", inapp: "In-app" },
    notifCols: { type: "Notification type", channel: "Channel", recipient: "Recipient", status: "Status", action: "Action" },
    notifTypes: {
      assignment: "Training assignment",
      deadline: "Training deadline reminder",
      sop: "SOP update",
      assessment: "Assessment result available",
      certificate: "Certificate validity reminder",
    },
    recipients: {
      assigned: "Assigned employees",
      related: "Related employees",
      participants: "Assessment participants",
      holders: "Certificate holders",
    },
    active: "Active",
    inactive: "Inactive",
    edit: "Edit",
    editRule: "Edit Notification Rule",
    fieldChannel: "Channel",
    fieldRecipient: "Recipient",
    fieldStatus: "Status",
    add: "Add / Update Setting",
    key: "Key",
    value: "Value",
    desc: "Description",
    action: "Action",
    emptySettings: "No system settings stored yet.",
    emptyAudit: "No audit logs recorded yet.",
    emptyNotif: "No notification rules yet.",
    loading: "Loading system data...",
    saved: "Setting saved successfully.",
    failed: "Failed to process system setting.",
    ssoSubtitle: "Configure Single Sign-On (OIDC / OAuth2) for signing in with corporate accounts.",
    ssoFields: {
      enabled: "Enable Company SSO",
      providerName: "Provider Name",
      clientId: "Client ID",
      clientSecret: "Client Secret",
      authorizeUrl: "Authorize URL",
      tokenUrl: "Token URL",
      userinfoUrl: "UserInfo URL",
      scopes: "Scopes",
      callbackUri: "Callback / Redirect URI (copy to your IdP)",
    },
    ssoPresets: "Quick presets:",
    ssoPresetGoogle: "Google Workspace",
    ssoPresetMicrosoft: "Microsoft Entra ID",
  },
} as const;

export default function SuperadminSystemPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [activeTab, setActiveTab] = useState<TabKey>("localization");
  const [settings, setSettings] = useState<SettingRow[]>([]);
  const [audits, setAudits] = useState<AuditRow[]>([]);
  const [rules, setRules] = useState<NotificationRule[]>(defaultRules);
  const [channelFilter, setChannelFilter] = useState<string>("all");
  const [locForm, setLocForm] = useState({ language: "id", timezone: "WIB (UTC+7)", dateFormat: "", numberFormat: "" });
  const [storForm, setStorForm] = useState({ maxFileSize: "", allowedFormats: "", totalCapacity: "", logRetention: "" });
  const [ssoForm, setSsoForm] = useState({
    enabled: false,
    provider_name: "SSO Perusahaan",
    client_id: "",
    client_secret: "",
    authorize_url: "",
    token_url: "",
    userinfo_url: "",
    scopes: "openid email profile",
  });
  const [showSsoSecret, setShowSsoSecret] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("success");
  const [modal, setModal] = useState<{ key: string; value: string } | null>(null);
  const [ruleModal, setRuleModal] = useState<NotificationRule | null>(null);
  const { locked, run } = useSubmitLock();

  const settingValue = (list: SettingRow[], key: string, fallback: string) =>
    list.find((s) => s.key === key)?.value ?? fallback;

  const loadData = async () => {
    setLoading(true);
    try {
      const [sRes, aRes] = await Promise.all([
        systemService.getSettings(),
        reportService.getAuditLogs({ per_page: 50 }).catch(() => ({ data: [] })),
      ]);
      const list: SettingRow[] = sRes?.data ?? [];
      setSettings(list);
      setAudits(aRes?.data ?? []);
      setLocForm({
        language: settingValue(list, "localization.default_language", "id"),
        timezone: settingValue(list, "localization.timezone", "WIB (UTC+7)"),
        dateFormat: settingValue(list, "localization.date_format", ""),
        numberFormat: settingValue(list, "localization.number_format", ""),
      });
      setStorForm({
        maxFileSize: settingValue(list, "storage.max_file_size", ""),
        allowedFormats: settingValue(list, "storage.allowed_formats", ""),
        totalCapacity: settingValue(list, "storage.total_capacity", ""),
        logRetention: settingValue(list, "storage.log_retention", ""),
      });
      setSsoForm({
        enabled: settingValue(list, "sso.enabled", "false") === "true",
        provider_name: settingValue(list, "sso.provider_name", "SSO Perusahaan"),
        client_id: settingValue(list, "sso.client_id", ""),
        client_secret: settingValue(list, "sso.client_secret", ""),
        authorize_url: settingValue(list, "sso.authorize_url", ""),
        token_url: settingValue(list, "sso.token_url", ""),
        userinfo_url: settingValue(list, "sso.userinfo_url", ""),
        scopes: settingValue(list, "sso.scopes", "openid email profile"),
      });
      const rulesRaw = list.find((s) => s.key === RULES_SETTING_KEY)?.value;
      if (rulesRaw) {
        try {
          setRules(JSON.parse(rulesRaw) as NotificationRule[]);
        } catch {
          setRules(defaultRules);
        }
      } else {
        setRules(defaultRules);
      }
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
  }, []);

  const flash = (type: "success" | "warning", msg: string) => {
    setNoticeType(type);
    setNotice(msg);
  };

  const saveLocalization = async () => {
    try {
      await Promise.all([
        systemService.updateSetting("localization.default_language", locForm.language),
        systemService.updateSetting("localization.timezone", locForm.timezone),
        systemService.updateSetting("localization.date_format", locForm.dateFormat),
        systemService.updateSetting("localization.number_format", locForm.numberFormat),
      ]);
      flash("success", copy.saved);
      loadData();
    } catch (err) {
      flash("warning", getApiErrorMessage(err, copy.failed));
    }
  };

  const saveStorage = async () => {
    try {
      await Promise.all([
        systemService.updateSetting("storage.max_file_size", storForm.maxFileSize),
        systemService.updateSetting("storage.allowed_formats", storForm.allowedFormats),
        systemService.updateSetting("storage.total_capacity", storForm.totalCapacity),
        systemService.updateSetting("storage.log_retention", storForm.logRetention),
      ]);
      flash("success", copy.saved);
      loadData();
    } catch (err) {
      flash("warning", getApiErrorMessage(err, copy.failed));
    }
  };

  const saveRule = async () => {
    if (!ruleModal) return;
    const next = rules.map((r) => (r.id === ruleModal.id ? ruleModal : r));
    try {
      await systemService.updateSetting(RULES_SETTING_KEY, JSON.stringify(next));
      setRules(next);
      setRuleModal(null);
      flash("success", copy.saved);
    } catch (err) {
      flash("warning", getApiErrorMessage(err, copy.failed));
    }
  };

  const saveSetting = async () => {
    if (!modal || !modal.key.trim()) return;
    try {
      await systemService.updateSetting(modal.key.trim(), modal.value);
      setModal(null);
      flash("success", copy.saved);
      loadData();
    } catch (err) {
      flash("warning", getApiErrorMessage(err, copy.failed));
    }
  };

  const filteredRules = rules.filter((r) => channelFilter === "all" || r.channel === channelFilter);

  const saveSso = async () => {
    try {
      await Promise.all([
        systemService.updateSetting("sso.enabled", ssoForm.enabled ? "true" : "false"),
        systemService.updateSetting("sso.provider_name", ssoForm.provider_name.trim() || "SSO Perusahaan"),
        systemService.updateSetting("sso.client_id", ssoForm.client_id.trim()),
        systemService.updateSetting("sso.client_secret", ssoForm.client_secret.trim()),
        systemService.updateSetting("sso.authorize_url", ssoForm.authorize_url.trim()),
        systemService.updateSetting("sso.token_url", ssoForm.token_url.trim()),
        systemService.updateSetting("sso.userinfo_url", ssoForm.userinfo_url.trim()),
        systemService.updateSetting("sso.scopes", ssoForm.scopes.trim() || "openid email profile"),
      ]);
      flash("success", copy.saved);
      loadData();
    } catch (err) {
      flash("warning", getApiErrorMessage(err, copy.failed));
    }
  };

  const applySsoPreset = (preset: "google" | "microsoft") => {
    if (preset === "google") {
      setSsoForm((prev) => ({
        ...prev,
        provider_name: "Google Workspace",
        authorize_url: "https://accounts.google.com/o/oauth2/v2/auth",
        token_url: "https://oauth2.googleapis.com/token",
        userinfo_url: "https://openidconnect.googleapis.com/v1/userinfo",
        scopes: "openid email profile",
      }));
    } else {
      setSsoForm((prev) => ({
        ...prev,
        provider_name: "Microsoft Entra ID",
        authorize_url: "https://login.microsoftonline.com/common/oauth2/v2.0/authorize",
        token_url: "https://login.microsoftonline.com/common/oauth2/v2.0/token",
        userinfo_url: "https://graph.microsoft.com/oidc/userinfo",
        scopes: "openid email profile",
      }));
    }
  };

  const ssoCallbackUri =
    typeof window !== "undefined" ? `${window.location.origin}/api/v1/auth/sso/callback` : "/api/v1/auth/sso/callback";

  const inputCls = "h-10 w-full rounded-sm border border-border-default px-3 text-sm";

  return (
    <SuperadminShell activePage="system" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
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

        {loading ? (
          <p className="text-sm text-text-secondary">{copy.loading}</p>
        ) : activeTab === "localization" ? (
          <div className="space-y-4">
            <p className="text-sm text-text-secondary">{copy.locSubtitle}</p>
            <div className="rounded-sm border border-border-default p-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.locFields.language}</label>
                  <select
                    value={locForm.language}
                    onChange={(e) => setLocForm({ ...locForm, language: e.target.value })}
                    className={inputCls}
                  >
                    <option value="id">{copy.languages.id}</option>
                    <option value="en">{copy.languages.en}</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.locFields.timezone}</label>
                  <select
                    value={locForm.timezone}
                    onChange={(e) => setLocForm({ ...locForm, timezone: e.target.value })}
                    className={inputCls}
                  >
                    {copy.timezones.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.locFields.dateFormat}</label>
                  <input
                    type="text"
                    value={locForm.dateFormat}
                    placeholder={locale === "id" ? "31 Desember 2026" : "31 December 2026"}
                    onChange={(e) => setLocForm({ ...locForm, dateFormat: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.locFields.numberFormat}</label>
                  <input
                    type="text"
                    value={locForm.numberFormat}
                    placeholder="1.234,56"
                    onChange={(e) => setLocForm({ ...locForm, numberFormat: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => void run(() => saveLocalization())}
                disabled={locked}
                className="mt-5 rounded-sm bg-brand-navy px-4 py-2 text-sm font-medium text-white hover:bg-brand-sidebar disabled:cursor-wait disabled:opacity-60"
              >
                {copy.save}
              </button>
            </div>
          </div>
        ) : activeTab === "notification" ? (
          <div className="space-y-4">
            <p className="text-sm text-text-secondary">{copy.notifSubtitle}</p>
            <div className="w-56">
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.channel}</label>
              <select
                value={channelFilter}
                onChange={(e) => setChannelFilter(e.target.value)}
                className={inputCls}
              >
                <option value="all">{copy.allChannels}</option>
                <option value="email">{copy.channels.email}</option>
                <option value="inapp">{copy.channels.inapp}</option>
              </select>
            </div>
            {filteredRules.length === 0 ? (
              <EmptyState message={copy.emptyNotif} />
            ) : (
              <div className="overflow-x-auto border-y border-border-default">
                <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                  <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                    <tr>
                      <th className="p-3">{copy.notifCols.type}</th>
                      <th className="p-3">{copy.notifCols.channel}</th>
                      <th className="p-3">{copy.notifCols.recipient}</th>
                      <th className="p-3">{copy.notifCols.status}</th>
                      <th className="p-3">{copy.notifCols.action}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-default">
                    {filteredRules.map((r) => (
                      <tr key={r.id}>
                        <td className="p-3 font-semibold">
                          {copy.notifTypes[r.type_key as keyof typeof copy.notifTypes] ?? r.type_key}
                        </td>
                        <td className="p-3 text-text-secondary">{copy.channels[r.channel]}</td>
                        <td className="p-3 text-text-secondary">
                          {copy.recipients[r.recipient_key as keyof typeof copy.recipients] ?? r.recipient_key}
                        </td>
                        <td className="p-3">
                          <span
                            className={`rounded-sm px-2 py-0.5 text-xs ${
                              r.active ? "bg-emerald-50 text-emerald-700" : "bg-[#F3F4F6] text-text-secondary"
                            }`}
                          >
                            {r.active ? copy.active : copy.inactive}
                          </span>
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => setRuleModal({ ...r })}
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
            )}
          </div>
        ) : activeTab === "storage" ? (
          <div className="space-y-4">
            <p className="text-sm text-text-secondary">{copy.storSubtitle}</p>
            <div className="rounded-sm border border-border-default p-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.storFields.maxFileSize}</label>
                  <input
                    type="text"
                    value={storForm.maxFileSize}
                    placeholder="25 MB"
                    onChange={(e) => setStorForm({ ...storForm, maxFileSize: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.storFields.allowedFormats}</label>
                  <input
                    type="text"
                    value={storForm.allowedFormats}
                    placeholder="PDF, JPG, PNG, MP4"
                    onChange={(e) => setStorForm({ ...storForm, allowedFormats: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.storFields.totalCapacity}</label>
                  <input
                    type="text"
                    value={storForm.totalCapacity}
                    placeholder="100 GB"
                    onChange={(e) => setStorForm({ ...storForm, totalCapacity: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.storFields.logRetention}</label>
                  <input
                    type="text"
                    value={storForm.logRetention}
                    placeholder={locale === "id" ? "90 hari" : "90 days"}
                    onChange={(e) => setStorForm({ ...storForm, logRetention: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => void run(() => saveStorage())}
                disabled={locked}
                className="mt-5 rounded-sm bg-brand-navy px-4 py-2 text-sm font-medium text-white hover:bg-brand-sidebar disabled:cursor-wait disabled:opacity-60"
              >
                {copy.save}
              </button>
            </div>
          </div>
        ) : activeTab === "sso" ? (
          <div className="space-y-4">
            <p className="text-sm text-text-secondary">{copy.ssoSubtitle}</p>
            <div className="rounded-sm border border-border-default p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-sm font-medium text-text-primary cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ssoForm.enabled}
                    onChange={(e) => setSsoForm({ ...ssoForm, enabled: e.target.checked })}
                    className="size-4 rounded-sm border-border-default"
                  />
                  {copy.ssoFields.enabled}
                </label>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-text-secondary">{copy.ssoPresets}</span>
                  <button
                    type="button"
                    onClick={() => applySsoPreset("google")}
                    className="rounded-sm border border-border-default px-2.5 py-1 hover:bg-[#F9FAFB]"
                  >
                    {copy.ssoPresetGoogle}
                  </button>
                  <button
                    type="button"
                    onClick={() => applySsoPreset("microsoft")}
                    className="rounded-sm border border-border-default px-2.5 py-1 hover:bg-[#F9FAFB]"
                  >
                    {copy.ssoPresetMicrosoft}
                  </button>
                </div>
              </div>

              <div className="rounded-sm bg-[#F9FAFB] border border-border-default p-3">
                <div className="text-xs font-semibold text-text-secondary">{copy.ssoFields.callbackUri}</div>
                <div className="mt-1 font-mono text-xs text-text-primary break-all">{ssoCallbackUri}</div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.ssoFields.providerName}</label>
                  <input
                    type="text"
                    value={ssoForm.provider_name}
                    onChange={(e) => setSsoForm({ ...ssoForm, provider_name: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.ssoFields.scopes}</label>
                  <input
                    type="text"
                    value={ssoForm.scopes}
                    onChange={(e) => setSsoForm({ ...ssoForm, scopes: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.ssoFields.clientId}</label>
                  <input
                    type="text"
                    value={ssoForm.client_id}
                    onChange={(e) => setSsoForm({ ...ssoForm, client_id: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.ssoFields.clientSecret}</label>
                  <div className="relative">
                    <input
                      type={showSsoSecret ? "text" : "password"}
                      value={ssoForm.client_secret}
                      onChange={(e) => setSsoForm({ ...ssoForm, client_secret: e.target.value })}
                      className={`${inputCls} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowSsoSecret((prev) => !prev)}
                      aria-label={showSsoSecret ? "Sembunyikan Client Secret" : "Tampilkan Client Secret"}
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-text-secondary hover:text-text-primary"
                    >
                      {showSsoSecret ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.ssoFields.authorizeUrl}</label>
                  <input
                    type="url"
                    value={ssoForm.authorize_url}
                    onChange={(e) => setSsoForm({ ...ssoForm, authorize_url: e.target.value })}
                    placeholder="https://accounts.google.com/o/oauth2/v2/auth"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.ssoFields.tokenUrl}</label>
                  <input
                    type="url"
                    value={ssoForm.token_url}
                    onChange={(e) => setSsoForm({ ...ssoForm, token_url: e.target.value })}
                    placeholder="https://oauth2.googleapis.com/token"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.ssoFields.userinfoUrl}</label>
                  <input
                    type="url"
                    value={ssoForm.userinfo_url}
                    onChange={(e) => setSsoForm({ ...ssoForm, userinfo_url: e.target.value })}
                    placeholder="https://openidconnect.googleapis.com/v1/userinfo"
                    className={inputCls}
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => void run(() => saveSso())}
                  disabled={locked}
                  className="rounded-sm bg-brand-navy px-4 py-2 text-sm font-medium text-white hover:bg-brand-sidebar disabled:cursor-wait disabled:opacity-60"
                >
                  {copy.save}
                </button>
              </div>
            </div>
          </div>
        ) : activeTab === "audit" ? (
          audits.length === 0 ? (
            <EmptyState message={copy.emptyAudit} />
          ) : (
            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                  <tr>
                    <th className="p-3">Time</th>
                    <th className="p-3">Actor</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Action</th>
                    <th className="p-3">Entity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {audits.map((a) => (
                    <tr key={a.id}>
                      <td className="p-3 text-text-secondary">{a.created_at ? new Date(a.created_at).toLocaleString() : "—"}</td>
                      <td className="p-3">{a.actor?.email || "system"}</td>
                      <td className="p-3 text-text-secondary">{a.event_category}</td>
                      <td className="p-3 font-mono text-xs">{a.action}</td>
                      <td className="p-3 text-text-secondary">{a.entity_type || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setModal({ key: "", value: "" })}
              className="rounded-sm bg-brand-navy px-4 py-2 text-sm font-medium text-white hover:bg-brand-sidebar"
            >
              {copy.add}
            </button>
            {settings.length === 0 ? (
              <EmptyState message={copy.emptySettings} />
            ) : (
              <div className="overflow-x-auto border-y border-border-default">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                    <tr>
                      <th className="p-3">{copy.key}</th>
                      <th className="p-3">{copy.value}</th>
                      <th className="p-3">{copy.desc}</th>
                      <th className="p-3">{copy.action}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-default">
                    {settings.map((s) => (
                      <tr key={s.key}>
                        <td className="p-3 font-mono text-xs font-semibold">{s.key}</td>
                        <td className="p-3 text-text-primary">{s.value}</td>
                        <td className="p-3 text-text-secondary">{s.description || "—"}</td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => setModal({ key: s.key, value: s.value })}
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
            )}
          </div>
        )}

        {ruleModal && (
          <ModalForm title={copy.editRule} isOpen={!!ruleModal} onClose={() => setRuleModal(null)} onSubmit={saveRule}>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.notifCols.type}</label>
              <input
                type="text"
                disabled
                value={copy.notifTypes[ruleModal.type_key as keyof typeof copy.notifTypes] ?? ruleModal.type_key}
                className={`${inputCls} bg-[#F3F4F6]`}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fieldChannel}</label>
              <select
                value={ruleModal.channel}
                onChange={(e) => setRuleModal({ ...ruleModal, channel: e.target.value as ChannelKey })}
                className={inputCls}
              >
                <option value="email">{copy.channels.email}</option>
                <option value="inapp">{copy.channels.inapp}</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fieldRecipient}</label>
              <select
                value={ruleModal.recipient_key}
                onChange={(e) => setRuleModal({ ...ruleModal, recipient_key: e.target.value })}
                className={inputCls}
              >
                {(Object.keys(copy.recipients) as string[]).map((k) => (
                  <option key={k} value={k}>
                    {copy.recipients[k as keyof typeof copy.recipients]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fieldStatus}</label>
              <select
                value={ruleModal.active ? "active" : "inactive"}
                onChange={(e) => setRuleModal({ ...ruleModal, active: e.target.value === "active" })}
                className={inputCls}
              >
                <option value="active">{copy.active}</option>
                <option value="inactive">{copy.inactive}</option>
              </select>
            </div>
          </ModalForm>
        )}

        {modal && (
          <ModalForm title={copy.add} isOpen={!!modal} onClose={() => setModal(null)} onSubmit={saveSetting}>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.key}</label>
              <input
                type="text"
                value={modal.key}
                onChange={(e) => setModal({ ...modal, key: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 font-mono text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.value}</label>
              <input
                type="text"
                value={modal.value}
                onChange={(e) => setModal({ ...modal, value: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
          </ModalForm>
        )}

        {notice && <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />}
      </div>
    </SuperadminShell>
  );
}
