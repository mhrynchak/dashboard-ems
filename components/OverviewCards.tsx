import {
  Activity,
  AlertTriangle,
  BatteryCharging,
  ChartColumn,
  SunMedium,
  Zap,
} from "lucide-react";
import { SiteSnapshot } from "@/lib/types";
import {
  formatCurrent,
  formatEnergy,
  formatPercent,
  formatPower,
  formatVoltage,
} from "@/lib/utils";

interface Props {
  site: SiteSnapshot;
}

const cards = (site: SiteSnapshot) => [
  {
    label: "Total AC Power",
    value: formatPower(site.totalAcPower),
    detail: `${site.activeDevices}/${site.totalDevices} devices online`,
    icon: Zap,
    tone: "border-teal-200 bg-teal-50/70 text-teal-900",
    iconTone: "bg-teal-500 text-white",
  },
  {
    label: "Total DC Power",
    value: formatPower(site.totalDcPower),
    detail: `Avg DC voltage ${formatVoltage(site.avgDcVoltage)}`,
    icon: SunMedium,
    tone: "border-slate-200 bg-white text-slate-900",
    iconTone: "bg-amber-100 text-amber-700",
  },
  {
    label: "Conversion Efficiency",
    value: formatPercent(site.efficiency),
    detail: `Avg AC voltage ${formatVoltage(site.avgAcVoltage)}`,
    icon: Activity,
    tone: "border-slate-200 bg-white text-slate-900",
    iconTone: "bg-emerald-100 text-emerald-700",
  },
  {
    label: "Daily Yield",
    value: formatEnergy(site.dailyYieldKwh),
    detail: `Total AC current ${formatCurrent(site.totalAcCurrent)}`,
    icon: ChartColumn,
    tone: "border-slate-200 bg-white text-slate-900",
    iconTone: "bg-violet-100 text-violet-700",
  },
  {
    label: "Active Devices",
    value: `${site.activeDevices}`,
    detail: `${site.totalDevices - site.activeDevices} not producing`,
    icon: BatteryCharging,
    tone: "border-slate-200 bg-white text-slate-900",
    iconTone: "bg-sky-100 text-sky-700",
  },
  {
    label: "Open Alerts",
    value: `${site.alarmCount}`,
    detail: site.alarmCount > 0 ? "Needs operator attention" : "Fleet is stable",
    icon: AlertTriangle,
    tone: "border-slate-200 bg-white text-slate-900",
    iconTone: "bg-rose-100 text-rose-700",
  },
];

export default function OverviewCards({ site }: Props) {
  return (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {cards(site).map((card) => {
        const Icon = card.icon;
        return (
          <article
            key={card.label}
            className={`rounded-xl border p-5 shadow-sm ${card.tone}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  {card.label}
                </p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight">
                  {card.value}
                </h2>
              </div>
              <div className={`rounded-lg p-3 ${card.iconTone}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-600">{card.detail}</p>
          </article>
        );
      })}
    </section>
  );
}
