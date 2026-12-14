"use client";

import { ManagerShell } from "@/components/manager/manager-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";

type CompetencyState = "achieved" | "gap" | "notAssessed";
type Competency = {
  id: string;
  idName: string;
  enName: string;
};
type MatrixMember = {
  name: string;
  levels: Record<string, CompetencyState>;
};

const competencies: Competency[] = [
  {
    id: "receiving",
    idName: "Penerimaan barang",
    enName: "Goods receiving",
  },
  {
    id: "storage",
    idName: "Penataan dan penyimpanan",
    enName: "Arrangement and storage",
  },
  {
    id: "inventory",
    idName: "Pencatatan persediaan",
    enName: "Inventory recording",
  },
  {
    id: "safety",
    idName: "Keselamatan kerja",
    enName: "Workplace safety",
  },
];

const members: MatrixMember[] = [
  {
    name: "Budi Santoso",
    levels: {
      receiving: "achieved",
      storage: "gap",
      inventory: "notAssessed",
      safety: "achieved",
    },
  },
  {
    name: "Siti Rahmah",
    levels: {
      receiving: "gap",
      storage: "achieved",
      inventory: "gap",
      safety: "notAssessed",
    },
  },
  {
    name: "Andi Wijaya",
    levels: {
      receiving: "achieved",
      storage: "notAssessed",
      inventory: "achieved",
      safety: "gap",
    },
  },
  {
    name: "Dewi Lestari",
    levels: {
      receiving: "notAssessed",
      storage: "gap",
      inventory: "achieved",
      safety: "achieved",
    },
  },
];

const translations = {
  id: {
    pageTitle: "Matriks Kompetensi",
    subtitle: "Level tercapai setiap anggota tim per kompetensi.",
    member: "Anggota",
    legend: {
      achieved: "3/3 Tercapai",
      gap: "2/3 Kesenjangan",
      notAssessed: "— Belum dinilai",
    },
    states: {
      achieved: "Tercapai",
      gap: "Kesenjangan",
      notAssessed: "Belum dinilai",
    },
  },
  en: {
    pageTitle: "Competency Matrix",
    subtitle: "Achieved level for each team member by competency.",
    member: "Team member",
    legend: {
      achieved: "3/3 Achieved",
      gap: "2/3 Gap",
      notAssessed: "— Not assessed",
    },
    states: {
      achieved: "Achieved",
      gap: "Gap",
      notAssessed: "Not assessed",
    },
  },
} as const;

const stateStyle: Record<CompetencyState, string> = {
  achieved: "bg-[#DCFCE7] text-[#15803D]",
  gap: "bg-[#FEF3C7] text-[#B45309]",
  notAssessed: "bg-[#F3F4F6] text-text-secondary",
};

export default function CompetencyMatrixPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];

  return (
    <ManagerShell
      activePage="competencies"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      <div
        aria-label={locale === "id" ? "Legenda status" : "Status legend"}
        className="mt-6 flex flex-wrap gap-3"
        role="list"
      >
        {(
          ["achieved", "gap", "notAssessed"] as const
        ).map((status) => (
          <span
            className={`inline-flex min-w-[108px] items-center rounded-sm px-2 py-1 text-xs leading-[18px] ${stateStyle[status]}`}
            key={status}
            role="listitem"
          >
            {copy.legend[status]}
          </span>
        ))}
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[900px] table-fixed border-collapse text-left">
          <colgroup>
            <col className="w-[20%]" />
            {competencies.map((competency) => (
              <col className="w-[20%]" key={competency.id} />
            ))}
          </colgroup>
          <thead>
            <tr className="h-12 border-b border-border-default bg-[#F3F4F6] text-sm font-medium text-text-primary">
              <th className="px-3 font-medium">{copy.member}</th>
              {competencies.map((competency) => (
                <th className="px-3 font-medium" key={competency.id}>
                  {locale === "id" ? competency.idName : competency.enName}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr
                className="h-16 border-b border-border-default text-sm text-text-primary"
                key={member.name}
              >
                <th className="px-3 text-left font-medium">{member.name}</th>
                {competencies.map((competency) => {
                  const state = member.levels[competency.id];

                  return (
                    <td className="px-3" key={competency.id}>
                      <span
                        aria-label={copy.states[state]}
                        className={`inline-flex min-w-[68px] justify-start rounded-sm px-2 py-1 text-xs leading-[18px] ${stateStyle[state]}`}
                      >
                        {state === "achieved"
                          ? "3/3"
                          : state === "gap"
                            ? "2/3"
                            : "—"}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ManagerShell>
  );
}
