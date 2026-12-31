"use client";

import { useEffect, useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { ModalForm } from "@/components/ui/modal-form";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { learningPathService } from "@/lib/learningPathService";
import { organizationService } from "@/lib/organizationService";
import { courseService } from "@/lib/courseService";
import { sopService } from "@/lib/sopService";
import { assessmentService } from "@/lib/assessmentService";
import { getApiErrorMessage } from "@/lib/api";

type TabKey = "all" | "mandatory" | "optional" | "rules";

interface PathRow {
  id: string;
  code: string;
  title: string;
  title_id?: string;
  title_en?: string;
  target_rule_type?: string;
  target_department_id?: string | null;
  target_position_id?: string | null;
  target_position_name?: string | null;
  target_department_name?: string | null;
  default_due_days?: number | null;
  is_mandatory?: boolean;
  is_active: boolean;
  items_count?: number;
  assignments_count?: number;
}

interface PathItemRow {
  id: string;
  sequence_order: number;
  item_type: "course" | "sop" | "assessment";
  item_id: string;
  is_mandatory: boolean;
}

interface SelectOption {
  id: string;
  label: string;
}

const translations = {
  id: {
    pageTitle: "Jalur Belajar",
    subtitle: "Kelola jalur belajar, jenis wajib atau opsional, dan aturan penugasan.",
    tabs: { all: "Semua Jalur", mandatory: "Wajib", optional: "Opsional", rules: "Aturan Penugasan" },
    addPath: "Tambah Jalur Belajar",
    editPath: "Ubah Jalur Belajar",
    addRule: "Tambah aturan",
    pathCols: { name: "Nama jalur", position: "Jabatan", stages: "Jumlah tahap", type: "Jenis", status: "Status", action: "Aksi" },
    ruleCols: { rule: "Aturan", condition: "Kondisi", path: "Jalur yang ditugaskan", applies: "Berlaku untuk", status: "Status", action: "Aksi" },
    types: { mandatory: "Wajib", optional: "Opsional" },
    active: "Aktif",
    inactive: "Nonaktif",
    activate: "Aktifkan",
    deactivate: "Nonaktifkan",
    edit: "Ubah",
    allPositions: "Semua jabatan",
    posLabel: "Jabatan",
    deptLabel: "Departemen",
    individual: "Karyawan tertentu",
    employees: (n: number) => `${n} karyawan`,
    empty: "Belum ada jalur belajar.",
    emptyRules: "Belum ada aturan penugasan.",
    loading: "Memuat jalur belajar...",
    saved: "Jalur belajar berhasil disimpan.",
    failed: "Gagal menyimpan jalur belajar.",
    fields: {
      code: "Kode",
      titleId: "Judul (ID)",
      titleEn: "Judul (EN)",
      target: "Tipe Target",
      dueDays: "Tenggat Default (hari)",
      type: "Jenis",
      department: "Departemen Target",
      position: "Jabatan Target",
      selectPlaceholder: "Pilih...",
    },
    manageItems: "Kelola Tahap",
    itemsModalTitle: (title: string) => `Tahapan: ${title}`,
    addItem: "Tambah Tahap",
    itemType: "Jenis Item",
    itemTarget: "Pilih Materi / SOP / Asesmen",
    itemOrder: "Urutan",
    deleteItem: "Hapus",
    noItems: "Belum ada tahapan di jalur belajar ini.",
    itemTypes: { course: "Kursus", sop: "SOP", assessment: "Asesmen" },
    itemSaved: "Tahapan berhasil ditambahkan.",
    itemDeleted: "Tahapan berhasil dihapus.",
  },
  en: {
    pageTitle: "Learning Paths",
    subtitle: "Manage learning paths, mandatory or optional type, and assignment rules.",
    tabs: { all: "All Paths", mandatory: "Mandatory", optional: "Optional", rules: "Assignment Rules" },
    addPath: "Add Learning Path",
    editPath: "Edit Learning Path",
    addRule: "Add rule",
    pathCols: { name: "Path name", position: "Position", stages: "Stages", type: "Type", status: "Status", action: "Action" },
    ruleCols: { rule: "Rule", condition: "Condition", path: "Assigned path", applies: "Applies to", status: "Status", action: "Action" },
    types: { mandatory: "Mandatory", optional: "Optional" },
    active: "Active",
    inactive: "Inactive",
    activate: "Activate",
    deactivate: "Deactivate",
    edit: "Edit",
    allPositions: "All positions",
    posLabel: "Position",
    deptLabel: "Department",
    individual: "Specific employee",
    employees: (n: number) => `${n} employees`,
    empty: "No learning paths yet.",
    emptyRules: "No assignment rules yet.",
    loading: "Loading learning paths...",
    saved: "Learning path saved successfully.",
    failed: "Failed to save learning path.",
    fields: {
      code: "Code",
      titleId: "Title (ID)",
      titleEn: "Title (EN)",
      target: "Target Type",
      dueDays: "Default Due Days",
      type: "Type",
      department: "Target Department",
      position: "Target Position",
      selectPlaceholder: "Select...",
    },
    manageItems: "Manage Stages",
    itemsModalTitle: (title: string) => `Stages: ${title}`,
    addItem: "Add Stage",
    itemType: "Item Type",
    itemTarget: "Select Course / SOP / Assessment",
    itemOrder: "Order",
    deleteItem: "Delete",
    noItems: "No stages in this learning path yet.",
    itemTypes: { course: "Course", sop: "SOP", assessment: "Assessment" },
    itemSaved: "Stage added successfully.",
    itemDeleted: "Stage removed successfully.",
  },
} as const;

export default function SuperadminLearningPathPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const [paths, setPaths] = useState<PathRow[]>([]);
  const [departments, setDepartments] = useState<SelectOption[]>([]);
  const [positions, setPositions] = useState<SelectOption[]>([]);
  const [catalog, setCatalog] = useState<{
    course: SelectOption[];
    sop: SelectOption[];
    assessment: SelectOption[];
  }>({ course: [], sop: [], assessment: [] });
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("success");
  const [deleting, setDeleting] = useState<{ id: string; label: string } | null>(null);
  const [modal, setModal] = useState<{
    id?: string;
    code: string;
    title_id: string;
    title_en: string;
    target_rule_type: "all" | "department" | "position" | "individual";
    target_department_id: string;
    target_position_id: string;
    default_due_days: string;
    is_mandatory: boolean;
  } | null>(null);
  const [itemsModal, setItemsModal] = useState<{
    path: PathRow;
    items: PathItemRow[];
    item_type: "course" | "sop" | "assessment";
    item_id: string;
    sequence_order: string;
    is_mandatory: boolean;
  } | null>(null);

  const loadPaths = async () => {
    setLoading(true);
    try {
      const [res, dRes, pRes, cRes, sRes, aRes] = await Promise.all([
        learningPathService.getLearningPaths({ per_page: 100 }),
        organizationService.getDepartments().catch(() => ({ data: [] })),
        organizationService.getPositions().catch(() => ({ data: [] })),
        courseService.getCourses({ per_page: 100 }).catch(() => ({ data: [] })),
        sopService.getSops({ status: "active" }).catch(() => ({ data: [] })),
        assessmentService.getAssessments({ per_page: 100 }).catch(() => ({ data: [] })),
      ]);
      setPaths(res?.data ?? []);
      setDepartments((dRes?.data ?? []).map((d: any) => ({ id: d.id, label: d.name })));
      setPositions((pRes?.data ?? []).map((p: any) => ({ id: p.id, label: p.name })));
      setCatalog({
        course: (cRes?.data ?? []).map((c: any) => ({ id: c.id, label: c.title || c.title_id || c.code })),
        sop: (sRes?.data ?? []).map((s: any) => ({ id: s.id, label: s.title || s.sop_code })),
        assessment: (aRes?.data ?? []).map((a: any) => ({
          id: a.id,
          label: (locale === "en" ? a.title_en || a.title_id : a.title_id) || a.code,
        })),
      });
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPaths();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const savePath = async () => {
    if (!modal) return;
    try {
      const payload = {
        code: modal.code,
        title_id: modal.title_id,
        title_en: modal.title_en || modal.title_id,
        target_rule_type: modal.target_rule_type,
        target_department_id:
          modal.target_rule_type === "department" && modal.target_department_id ? modal.target_department_id : null,
        target_position_id:
          modal.target_rule_type === "position" && modal.target_position_id ? modal.target_position_id : null,
        default_due_days: modal.default_due_days ? Number(modal.default_due_days) : null,
        is_mandatory: modal.is_mandatory,
      };
      if (modal.id) {
        await learningPathService.updateLearningPath(modal.id, payload);
      } else {
        await learningPathService.createLearningPath(payload);
      }
      setModal(null);
      setNoticeType("success");
      setNotice(copy.saved);
      loadPaths();
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    }
  };

  const toggleActive = async (p: PathRow) => {
    try {
      if (p.is_active) {
        await learningPathService.deactivateLearningPath(p.id);
      } else {
        await learningPathService.activateLearningPath(p.id);
      }
      setNoticeType("success");
      setNotice(copy.saved);
      loadPaths();
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    }
  };

  const positionLabel = (p: PathRow): string => {
    if (p.target_rule_type === "position" && p.target_position_name) return p.target_position_name;
    if (p.target_rule_type === "department" && p.target_department_name) return p.target_department_name;
    if (p.target_rule_type === "individual") return copy.individual;
    if (p.target_position_name) return p.target_position_name;
    if (p.target_department_name) return p.target_department_name;
    return copy.allPositions;
  };

  const conditionChips = (p: PathRow): string[] => {
    if (p.target_rule_type === "position") return [`${copy.posLabel} = ${p.target_position_name || "—"}`];
    if (p.target_rule_type === "department") return [`${copy.deptLabel} = ${p.target_department_name || "—"}`];
    if (p.target_rule_type === "individual") return [copy.individual];
    return [copy.allPositions];
  };

  const visiblePaths = paths.filter((p) => {
    if (activeTab === "mandatory") return !!p.is_mandatory;
    if (activeTab === "optional") return !p.is_mandatory;
    return true;
  });

  const openNew = () =>
    setModal({
      code: "",
      title_id: "",
      title_en: "",
      target_rule_type: "all",
      target_department_id: departments[0]?.id ?? "",
      target_position_id: positions[0]?.id ?? "",
      default_due_days: "30",
      is_mandatory: true,
    });

  const openEdit = (p: PathRow) =>
    setModal({
      id: p.id,
      code: p.code,
      title_id: p.title_id || p.title,
      title_en: p.title_en || p.title,
      target_rule_type: (p.target_rule_type as "all" | "department" | "position" | "individual") || "all",
      target_department_id: p.target_department_id ?? departments[0]?.id ?? "",
      target_position_id: p.target_position_id ?? positions[0]?.id ?? "",
      default_due_days: String(p.default_due_days ?? ""),
      is_mandatory: !!p.is_mandatory,
    });

  const openItemsManager = async (p: PathRow) => {
    try {
      const res = await learningPathService.getItems(p.id);
      const items: PathItemRow[] = res?.data ?? [];
      setItemsModal({
        path: p,
        items,
        item_type: "course",
        item_id: catalog.course[0]?.id ?? "",
        sequence_order: String(items.length + 1),
        is_mandatory: true,
      });
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    }
  };

  const handleAddItem = async () => {
    if (!itemsModal || !itemsModal.item_id) return;
    try {
      await learningPathService.createItem(itemsModal.path.id, {
        item_type: itemsModal.item_type,
        item_id: itemsModal.item_id,
        sequence_order: Number(itemsModal.sequence_order || itemsModal.items.length + 1),
        is_mandatory: itemsModal.is_mandatory,
      });
      const res = await learningPathService.getItems(itemsModal.path.id);
      const items: PathItemRow[] = res?.data ?? [];
      setItemsModal({ ...itemsModal, items, sequence_order: String(items.length + 1) });
      setNoticeType("success");
      setNotice(copy.itemSaved);
      loadPaths();
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!itemsModal) return;
    try {
      await learningPathService.deleteItem(itemsModal.path.id, itemId);
      const res = await learningPathService.getItems(itemsModal.path.id);
      setItemsModal({ ...itemsModal, items: res?.data ?? [] });
      setNoticeType("success");
      setNotice(copy.itemDeleted);
      loadPaths();
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    }
  };

  const resolveCatalogLabel = (type: string, id: string) => {
    const list = catalog[type as keyof typeof catalog] ?? [];
    return list.find((item) => item.id === id)?.label || id;
  };

  const statusChip = (active: boolean) => (
    <span
      className={`rounded-sm px-2 py-0.5 text-xs ${
        active ? "bg-emerald-50 text-emerald-700" : "bg-[#F3F4F6] text-text-secondary"
      }`}
    >
      {active ? copy.active : copy.inactive}
    </span>
  );

  return (
    <SuperadminShell activePage="learning-path" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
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
        ) : activeTab === "rules" ? (
          <div className="space-y-4">
            <button
              type="button"
              onClick={openNew}
              className="rounded-sm bg-brand-navy px-4 py-2 text-sm font-medium text-white hover:bg-brand-sidebar"
            >
              {copy.addRule}
            </button>
            {paths.length === 0 ? (
              <EmptyState message={copy.emptyRules} />
            ) : (
              <div className="overflow-x-auto border-y border-border-default">
                <table className="w-full min-w-[860px] border-collapse text-left text-sm">
                  <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                    <tr>
                      <th className="p-3">{copy.ruleCols.rule}</th>
                      <th className="p-3">{copy.ruleCols.condition}</th>
                      <th className="p-3">{copy.ruleCols.path}</th>
                      <th className="p-3">{copy.ruleCols.applies}</th>
                      <th className="p-3">{copy.ruleCols.status}</th>
                      <th className="p-3">{copy.ruleCols.action}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-default">
                    {paths.map((p) => (
                      <tr key={p.id}>
                        <td className="p-3 font-semibold text-text-primary">{p.title}</td>
                        <td className="p-3">
                          <span className="flex flex-wrap gap-1">
                            {conditionChips(p).map((chip) => (
                              <span
                                key={chip}
                                className="rounded-sm border border-border-default bg-[#F9FAFB] px-2 py-0.5 text-xs text-text-secondary"
                              >
                                {chip}
                              </span>
                            ))}
                          </span>
                        </td>
                        <td className="p-3 text-text-secondary">{p.title}</td>
                        <td className="p-3 text-text-secondary">{copy.employees(p.assignments_count ?? 0)}</td>
                        <td className="p-3">{statusChip(p.is_active)}</td>
                        <td className="p-3 space-x-3 whitespace-nowrap">
                          <button type="button" onClick={() => openItemsManager(p)} className="text-action-link hover:underline">
                            {copy.manageItems}
                          </button>
                          <button type="button" onClick={() => openEdit(p)} className="text-action-link hover:underline">
                            {copy.edit}
                          </button>
                          <button type="button" onClick={() => toggleActive(p)} className="text-action-link hover:underline">
                            {p.is_active ? copy.deactivate : copy.activate}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              onClick={openNew}
              className="rounded-sm bg-brand-navy px-4 py-2 text-sm font-medium text-white hover:bg-brand-sidebar"
            >
              {copy.addPath}
            </button>
            {visiblePaths.length === 0 ? (
              <EmptyState message={copy.empty} />
            ) : (
              <div className="overflow-x-auto border-y border-border-default">
                <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                  <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                    <tr>
                      <th className="p-3">{copy.pathCols.name}</th>
                      <th className="p-3">{copy.pathCols.position}</th>
                      <th className="p-3">{copy.pathCols.stages}</th>
                      <th className="p-3">{copy.pathCols.type}</th>
                      <th className="p-3">{copy.pathCols.status}</th>
                      <th className="p-3">{copy.pathCols.action}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-default">
                    {visiblePaths.map((p) => (
                      <tr key={p.id}>
                        <td className="p-3 font-semibold text-text-primary">{p.title}</td>
                        <td className="p-3 text-text-secondary">{positionLabel(p)}</td>
                        <td className="p-3">{p.items_count ?? 0}</td>
                        <td className="p-3">
                          <span
                            className={`rounded-sm px-2 py-0.5 text-xs ${
                              p.is_mandatory
                                ? "bg-brand-navy/10 text-brand-navy"
                                : "bg-[#F3F4F6] text-text-secondary"
                            }`}
                          >
                            {p.is_mandatory ? copy.types.mandatory : copy.types.optional}
                          </span>
                        </td>
                        <td className="p-3">{statusChip(p.is_active)}</td>
                        <td className="p-3 space-x-3 whitespace-nowrap">
                          <button type="button" onClick={() => openItemsManager(p)} className="text-action-link hover:underline">
                            {copy.manageItems}
                          </button>
                          <button type="button" onClick={() => openEdit(p)} className="text-action-link hover:underline">
                            {copy.edit}
                          </button>
                          <button type="button" onClick={() => toggleActive(p)} className="text-action-link hover:underline">
                            {p.is_active ? copy.deactivate : copy.activate}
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

        {modal && (
          <ModalForm title={modal.id ? copy.editPath : copy.addPath} isOpen={!!modal} onClose={() => setModal(null)} onSubmit={savePath}>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fields.code}</label>
              <input
                type="text"
                disabled={!!modal.id}
                value={modal.code}
                onChange={(e) => setModal({ ...modal, code: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm disabled:bg-[#F3F4F6]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fields.titleId}</label>
              <input
                type="text"
                value={modal.title_id}
                onChange={(e) => setModal({ ...modal, title_id: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fields.titleEn}</label>
              <input
                type="text"
                value={modal.title_en}
                onChange={(e) => setModal({ ...modal, title_en: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fields.target}</label>
                <select
                  value={modal.target_rule_type}
                  onChange={(e) => setModal({ ...modal, target_rule_type: e.target.value as "all" | "department" | "position" | "individual" })}
                  className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm"
                >
                  <option value="all">all</option>
                  <option value="department">department</option>
                  <option value="position">position</option>
                  <option value="individual">individual</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fields.type}</label>
                <select
                  value={modal.is_mandatory ? "mandatory" : "optional"}
                  onChange={(e) => setModal({ ...modal, is_mandatory: e.target.value === "mandatory" })}
                  className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm"
                >
                  <option value="mandatory">{copy.types.mandatory}</option>
                  <option value="optional">{copy.types.optional}</option>
                </select>
              </div>
            </div>
            {modal.target_rule_type === "department" && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fields.department}</label>
                <select
                  value={modal.target_department_id}
                  onChange={(e) => setModal({ ...modal, target_department_id: e.target.value })}
                  className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm"
                >
                  <option value="">{copy.fields.selectPlaceholder}</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {modal.target_rule_type === "position" && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fields.position}</label>
                <select
                  value={modal.target_position_id}
                  onChange={(e) => setModal({ ...modal, target_position_id: e.target.value })}
                  className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm"
                >
                  <option value="">{copy.fields.selectPlaceholder}</option>
                  {positions.map((pos) => (
                    <option key={pos.id} value={pos.id}>
                      {pos.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fields.dueDays}</label>
              <input
                type="number"
                value={modal.default_due_days}
                onChange={(e) => setModal({ ...modal, default_due_days: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
          </ModalForm>
        )}

        {itemsModal && (
          <ModalForm
            title={copy.itemsModalTitle(itemsModal.path.title)}
            isOpen={!!itemsModal}
            onClose={() => setItemsModal(null)}
            onSubmit={handleAddItem}
            submitLabel={copy.addItem}
          >
            <div className="space-y-4">
              {itemsModal.items.length === 0 ? (
                <p className="text-xs text-text-secondary">{copy.noItems}</p>
              ) : (
                <ul className="max-h-48 divide-y divide-border-default overflow-y-auto rounded-sm border border-border-default">
                  {itemsModal.items.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                      <div className="min-w-0">
                        <span className="font-semibold text-text-primary">
                          #{item.sequence_order} · {resolveCatalogLabel(item.item_type, item.item_id)}
                        </span>
                        <span className="ml-2 text-text-secondary">
                          ({copy.itemTypes[item.item_type]} · {item.is_mandatory ? copy.types.mandatory : copy.types.optional})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleting({
                            id: item.id,
                            label: resolveCatalogLabel(item.item_type, item.item_id),
                          })
                        }
                        className="shrink-0 text-red-600 hover:underline"
                      >
                        {copy.deleteItem}
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <div className="grid grid-cols-2 gap-3 border-t border-border-default pt-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.itemType}</label>
                  <select
                    value={itemsModal.item_type}
                    onChange={(e) => {
                      const nextType = e.target.value as "course" | "sop" | "assessment";
                      setItemsModal({
                        ...itemsModal,
                        item_type: nextType,
                        item_id: catalog[nextType][0]?.id ?? "",
                      });
                    }}
                    className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm"
                  >
                    <option value="course">{copy.itemTypes.course}</option>
                    <option value="sop">{copy.itemTypes.sop}</option>
                    <option value="assessment">{copy.itemTypes.assessment}</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.itemOrder}</label>
                  <input
                    type="number"
                    min={1}
                    value={itemsModal.sequence_order}
                    onChange={(e) => setItemsModal({ ...itemsModal, sequence_order: e.target.value })}
                    className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.itemTarget}</label>
                <select
                  value={itemsModal.item_id}
                  onChange={(e) => setItemsModal({ ...itemsModal, item_id: e.target.value })}
                  className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm"
                >
                  <option value="">{copy.fields.selectPlaceholder}</option>
                  {(catalog[itemsModal.item_type] ?? []).map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-2 text-xs text-text-primary">
                <input
                  type="checkbox"
                  checked={itemsModal.is_mandatory}
                  onChange={(e) => setItemsModal({ ...itemsModal, is_mandatory: e.target.checked })}
                />
                {copy.types.mandatory}
              </label>
            </div>
          </ModalForm>
        )}

        {notice && <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />}
        {deleting && (
          <ConfirmModal
            danger
            itemLabel={deleting.label}
            onConfirm={() => handleDeleteItem(deleting.id)}
            onClose={() => setDeleting(null)}
          />
        )}
      </div>
    </SuperadminShell>
  );
}
