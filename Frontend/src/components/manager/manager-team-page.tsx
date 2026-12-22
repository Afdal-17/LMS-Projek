"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ManagerShell } from "@/components/manager/manager-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { EmptyState } from "@/components/ui/empty-error-state";

type Member = {
  id: string;
  name: string;
  role: string;
  courses: string;
  sop: string;
  assessment: "passed" | "notStarted";
  evaluation: "waiting" | "completed" | "notEvaluated";
  dueDate: string;
};

type MemberStatus = "all" | Member["evaluation"];

const members: Record<"id" | "en", Member[]> = {
  id: [
    {
      id: "budi-santoso",
      name: "Budi Santoso",
      role: "Staf Gudang",
      courses: "3/5",
      sop: "4/5",
      assessment: "passed",
      evaluation: "waiting",
      dueDate: "05 Des 2026",
    },
    {
      id: "siti-rahmah",
      name: "Siti Rahmah",
      role: "Staf Gudang",
      courses: "5/5",
      sop: "5/5",
      assessment: "passed",
      evaluation: "waiting",
      dueDate: "06 Des 2026",
    },
    {
      id: "andi-wijaya",
      name: "Andi Wijaya",
      role: "Staf Gudang",
      courses: "4/5",
      sop: "3/5",
      assessment: "notStarted",
      evaluation: "waiting",
      dueDate: "08 Des 2026",
    },
    {
      id: "dewi-lestari",
      name: "Dewi Lestari",
      role: "Staf Gudang",
      courses: "5/5",
      sop: "5/5",
      assessment: "passed",
      evaluation: "completed",
      dueDate: "12 Des 2026",
    },
    {
      id: "rizky-pratama",
      name: "Rizky Pratama",
      role: "Staf Gudang",
      courses: "2/5",
      sop: "2/5",
      assessment: "notStarted",
      evaluation: "notEvaluated",
      dueDate: "15 Des 2026",
    },
  ],
  en: [
    {
      id: "budi-santoso",
      name: "Budi Santoso",
      role: "Warehouse Staff",
      courses: "3/5",
      sop: "4/5",
      assessment: "passed",
      evaluation: "waiting",
      dueDate: "05 Dec 2026",
    },
    {
      id: "siti-rahmah",
      name: "Siti Rahmah",
      role: "Warehouse Staff",
      courses: "5/5",
      sop: "5/5",
      assessment: "passed",
      evaluation: "waiting",
      dueDate: "06 Dec 2026",
    },
    {
      id: "andi-wijaya",
      name: "Andi Wijaya",
      role: "Warehouse Staff",
      courses: "4/5",
      sop: "3/5",
      assessment: "notStarted",
      evaluation: "waiting",
      dueDate: "08 Dec 2026",
    },
    {
      id: "dewi-lestari",
      name: "Dewi Lestari",
      role: "Warehouse Staff",
      courses: "5/5",
      sop: "5/5",
      assessment: "passed",
      evaluation: "completed",
      dueDate: "12 Dec 2026",
    },
    {
      id: "rizky-pratama",
      name: "Rizky Pratama",
      role: "Warehouse Staff",
      courses: "2/5",
      sop: "2/5",
      assessment: "notStarted",
      evaluation: "notEvaluated",
      dueDate: "15 Dec 2026",
    },
  ],
};

const translations = {
  id: {
    pageTitle: "Tim Saya",
    subtitle: "Pantau progres dan evaluasi anggota tim.",
    statusFilter: "Status",
    allStatuses: "Semua status",
    statuses: {
      waiting: "Menunggu",
      completed: "Selesai",
      notEvaluated: "Belum evaluasi",
    },
    searchPlaceholder: "Cari nama",
    searchLabel: "Cari anggota tim berdasarkan nama",
    name: "Nama",
    role: "Jabatan",
    courses: "Kursus wajib",
    sop: "SOP",
    assessment: "Asesmen",
    evaluation: "Evaluasi praktik",
    dueDate: "Jatuh tempo",
    passed: "Lulus",
    notStarted: "Belum",
    resultCount: (count: number) => `${count} anggota tim`,
    otherStatus: "Status lainnya:",
    pendingHeading: "Menunggu evaluasi Anda",
    pendingMembers: (count: number) => `${count} anggota tim`,
    score: "Nilai",
    noResults: "Tidak ada anggota tim yang sesuai dengan filter.",
  },
  en: {
    pageTitle: "My Team",
    subtitle: "Monitor your team members' progress and evaluations.",
    statusFilter: "Status",
    allStatuses: "All statuses",
    statuses: {
      waiting: "Waiting",
      completed: "Completed",
      notEvaluated: "Not evaluated",
    },
    searchPlaceholder: "Search name",
    searchLabel: "Search team members by name",
    name: "Name",
    role: "Job title",
    courses: "Required courses",
    sop: "SOP",
    assessment: "Assessment",
    evaluation: "Practical evaluation",
    dueDate: "Due date",
    passed: "Passed",
    notStarted: "Not started",
    resultCount: (count: number) => `${count} team members`,
    otherStatus: "Other status:",
    pendingHeading: "Awaiting your evaluation",
    pendingMembers: (count: number) => `${count} team members`,
    score: "Score",
    noResults: "No team members match these filters.",
  },
} as const;

function StatusChip({
  children,
  tone,
}: {
  children: string;
  tone: "success" | "warning" | "neutral";
}) {
  const toneClass = {
    success: "bg-[#DCFCE7] text-[#15803D]",
    warning: "bg-[#FEF3C7] text-[#B45309]",
    neutral: "bg-[#F3F4F6] text-text-secondary",
  }[tone];

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-sm px-2 py-1 text-xs leading-[18px] ${toneClass}`}
    >
      {children}
    </span>
  );
}

export default function ManagerTeamPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const [statusFilter, setStatusFilter] = useState<MemberStatus>("all");
  const [search, setSearch] = useState("");
  const copy = translations[locale];

  const filteredMembers = useMemo(
    () =>
      members[locale].filter((member) => {
        const matchesStatus =
          statusFilter === "all" || member.evaluation === statusFilter;
        const matchesSearch = member.name
          .toLocaleLowerCase(locale === "id" ? "id-ID" : "en-US")
          .includes(search.trim().toLocaleLowerCase(locale === "id" ? "id-ID" : "en-US"));
        return matchesStatus && matchesSearch;
      }),
    [locale, search, statusFilter],
  );

  const waitingMembers = members[locale].filter(
    (member) => member.evaluation === "waiting",
  );

  const aside = (
    <div>
      <h2 className="text-base font-semibold leading-6 text-text-primary">
        {copy.pendingHeading}
      </h2>
      <p className="mt-1 text-sm leading-5 text-text-secondary">
        {copy.pendingMembers(waitingMembers.length)}
      </p>
      <ul className="mt-6">
        {waitingMembers.map((member) => (
          <li
            className="flex min-h-[88px] items-center justify-between gap-3 border-b border-border-default py-4"
            key={member.name}
          >
            <div className="min-w-0">
              <p className="text-sm font-medium text-text-primary">
                {member.name}
              </p>
              <p className="mt-1 text-xs leading-[18px] text-text-secondary">
                {member.role}
              </p>
            </div>
            <Link
              className="shrink-0 text-sm text-action-link hover:underline"
              href={`/manager/evaluations/${member.id}`}
            >
              {copy.score}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <ManagerShell
      activePage="team"
      aside={aside}
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      <div className="mt-6 flex flex-wrap gap-4">
        <label className="flex h-10 w-full max-w-[232px] items-center gap-2 border border-border-default px-3 text-sm text-text-primary">
          <span className="sr-only">{copy.statusFilter}</span>
          <span>{copy.statusFilter}:</span>
          <select
            className="min-w-0 flex-1 bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
            onChange={(event) =>
              setStatusFilter(event.target.value as MemberStatus)
            }
            value={statusFilter}
          >
            <option value="all">{copy.allStatuses}</option>
            <option value="waiting">{copy.statuses.waiting}</option>
            <option value="completed">{copy.statuses.completed}</option>
            <option value="notEvaluated">{copy.statuses.notEvaluated}</option>
          </select>
        </label>

        <input
          aria-label={copy.searchLabel}
          className="h-10 w-full max-w-[280px] border border-border-default px-3 text-sm text-text-primary placeholder:text-text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
          onChange={(event) => setSearch(event.target.value)}
          placeholder={copy.searchPlaceholder}
          type="search"
          value={search}
        />
        <FilterTrigger
          fields={[
            {
              key: "status",
              label: copy.statusFilter,
              onChange: (value) => setStatusFilter(value as MemberStatus),
              options: [
                { value: "all", label: copy.allStatuses },
                { value: "waiting", label: copy.statuses.waiting },
                { value: "completed", label: copy.statuses.completed },
                { value: "notEvaluated", label: copy.statuses.notEvaluated },
              ],
              placeholder: copy.statusFilter,
              value: statusFilter,
            },
          ]}
          onReset={() => setStatusFilter("all")}
        />
      </div>

      {filteredMembers.length > 0 ? (
        <div className="mt-6 overflow-x-auto border border-border-default">
          <table className="w-full min-w-[820px] table-fixed border-collapse text-left">
            <colgroup>
              <col className="w-[18%]" />
              <col className="w-[14%]" />
              <col className="w-[12%]" />
              <col className="w-[8%]" />
              <col className="w-[12%]" />
              <col className="w-[19%]" />
              <col className="w-[17%]" />
            </colgroup>
            <thead>
              <tr className="h-[52px] border-b border-border-default bg-[#F3F4F6] text-xs font-medium text-text-secondary">
                <th className="px-2 font-medium">{copy.name}</th>
                <th className="px-2 font-medium">{copy.role}</th>
                <th className="px-2 font-medium">{copy.courses}</th>
                <th className="px-2 font-medium">{copy.sop}</th>
                <th className="px-2 font-medium">{copy.assessment}</th>
                <th className="px-2 font-medium">{copy.evaluation}</th>
                <th className="px-2 font-medium">{copy.dueDate}</th>
              </tr>
            </thead>
            <tbody>
              {filteredMembers.map((member) => (
                <tr
                  className="h-[72px] border-b border-border-default text-xs text-text-primary last:border-b-0"
                  key={member.name}
                >
                  <th className="px-2 text-left font-medium">{member.name}</th>
                  <td className="px-2 text-text-secondary">{member.role}</td>
                  <td className="px-2">{member.courses}</td>
                  <td className="px-2">{member.sop}</td>
                  <td className="px-2">
                    <StatusChip
                      tone={
                        member.assessment === "passed" ? "success" : "neutral"
                      }
                    >
                      {member.assessment === "passed"
                        ? copy.passed
                        : copy.notStarted}
                    </StatusChip>
                  </td>
                  <td className="px-2">
                    <StatusChip
                      tone={
                        member.evaluation === "waiting"
                          ? "warning"
                          : member.evaluation === "completed"
                            ? "success"
                            : "neutral"
                      }
                    >
                      {member.evaluation === "waiting"
                        ? copy.statuses.waiting
                        : member.evaluation === "completed"
                          ? copy.statuses.completed
                          : copy.statuses.notEvaluated}
                    </StatusChip>
                  </td>
                  <td className="px-2 whitespace-nowrap">{member.dueDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState message={copy.noResults} />
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-text-secondary">
        <p>{copy.resultCount(filteredMembers.length)}</p>
        <p className="flex items-center gap-2">
          {copy.otherStatus}
          <StatusChip tone="neutral">{copy.statuses.notEvaluated}</StatusChip>
        </p>
      </div>

    </ManagerShell>
  );
}
