"use client";
import { ManagerShell } from "@/components/manager/manager-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";

const dashboardData = {
  id: {
    metrics: [
      { label: "Anggota tim", value: "5" },
      { label: "Menunggu evaluasi", value: "3" },
      { label: "Wajib terlambat", value: "1" },
      { label: "Asesmen perlu tindakan", value: "2" },
    ],
    actions: [
      {
        name: "Budi Santoso",
        task: "Nilai evaluasi praktik",
        date: "07 Des 2026",
      },
      {
        name: "Siti Rahmah",
        task: "Nilai evaluasi praktik",
        date: "08 Des 2026",
      },
      {
        name: "Andi Wijaya",
        task: "Tindak lanjuti kursus wajib terlambat",
        date: "06 Des 2026",
      },
      {
        name: "Dewi Lestari",
        task: "Tinjau hasil asesmen",
        date: "09 Des 2026",
      },
    ],
    activities: [
      {
        date: "07 Des 2026",
        description:
          "Budi Santoso menyelesaikan kursus Keselamatan Kerja.",
      },
      {
        date: "07 Des 2026",
        description: "Siti Rahmah mengirim bukti evaluasi praktik.",
      },
      {
        date: "06 Des 2026",
        description: "Dewi Lestari menyelesaikan asesmen Penanganan Barang.",
      },
      {
        date: "06 Des 2026",
        description: "Rizky Pratama menyelesaikan kursus Penerimaan Barang.",
      },
    ],
  },
  en: {
    metrics: [
      { label: "Team members", value: "5" },
      { label: "Evaluations pending", value: "3" },
      { label: "Overdue required", value: "1" },
      { label: "Assessments need action", value: "2" },
    ],
    actions: [
      {
        name: "Budi Santoso",
        task: "Score practical evaluation",
        date: "07 Dec 2026",
      },
      {
        name: "Siti Rahmah",
        task: "Score practical evaluation",
        date: "08 Dec 2026",
      },
      {
        name: "Andi Wijaya",
        task: "Follow up overdue required course",
        date: "06 Dec 2026",
      },
      {
        name: "Dewi Lestari",
        task: "Review assessment results",
        date: "09 Dec 2026",
      },
    ],
    activities: [
      {
        date: "07 Dec 2026",
        description:
          "Budi Santoso completed the Workplace Safety course.",
      },
      {
        date: "07 Dec 2026",
        description: "Siti Rahmah submitted practical evaluation evidence.",
      },
      {
        date: "06 Dec 2026",
        description: "Dewi Lestari completed the Goods Handling assessment.",
      },
      {
        date: "06 Dec 2026",
        description: "Rizky Pratama completed the Goods Receiving course.",
      },
    ],
  },
} as const;

const translations = {
  id: {
    pageTitle: "Dashboard",
    subtitle: "Ringkasan tim Anda hari ini.",
    actionsHeading: "Perlu tindakan",
    activityHeading: "Aktivitas terbaru",
  },
  en: {
    pageTitle: "Dashboard",
    subtitle: "Your team summary for today.",
    actionsHeading: "Needs attention",
    activityHeading: "Recent activity",
  },
} as const;

export default function ManagerDashboard() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const data = dashboardData[locale];

  return (
    <ManagerShell
      activePage="dashboard"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      <section
        aria-label={locale === "id" ? "Ringkasan tim" : "Team summary"}
        className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4"
      >
        {data.metrics.map((metric) => (
          <div
            className="min-h-[88px] border-b border-border-default pb-4"
            key={metric.label}
          >
            <p className="text-sm leading-5 text-text-secondary">
              {metric.label}
            </p>
            <p className="mt-2 text-2xl font-semibold leading-8 text-text-primary">
              {metric.value}
            </p>
          </div>
        ))}
      </section>

      <section aria-labelledby="manager-actions-heading" className="mt-6">
        <h2
          className="mb-3 text-base font-semibold leading-6 text-text-primary"
          id="manager-actions-heading"
        >
          {copy.actionsHeading}
        </h2>
        <ul>
          {data.actions.map((action) => (
            <li
              className="grid min-h-14 grid-cols-1 items-center gap-2 border-b border-border-default py-3 text-sm sm:grid-cols-[minmax(160px,0.8fr)_minmax(0,2fr)_minmax(120px,0.7fr)] sm:gap-4"
              key={`${action.name}-${action.task}`}
            >
              <span className="font-medium text-text-primary">
                {action.name}
              </span>
              <span className="text-text-primary">{action.task}</span>
              <span className="text-text-secondary sm:text-right">
                {action.date}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="manager-activity-heading" className="mt-6">
        <h2
          className="mb-3 text-base font-semibold leading-6 text-text-primary"
          id="manager-activity-heading"
        >
          {copy.activityHeading}
        </h2>
        <ul>
          {data.activities.map((activity) => (
            <li
              className="grid min-h-12 grid-cols-1 items-center gap-2 border-b border-border-default py-3 text-sm sm:grid-cols-[148px_minmax(0,1fr)] sm:gap-4"
              key={`${activity.date}-${activity.description}`}
            >
              <span className="text-text-secondary">{activity.date}</span>
              <span className="text-text-primary">{activity.description}</span>
            </li>
          ))}
        </ul>
      </section>

    </ManagerShell>
  );
}
