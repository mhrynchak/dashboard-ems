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
    tone: "from-sky-500/15 to-sky-500/5 text-sky-900",
  },
  {
    label: "Total DC Power",
    value: formatPower(site.totalDcPower),
    detail: `Avg DC voltage ${formatVoltage(site.avgDcVoltage)}`,
    icon: SunMedium,
    tone: "from-amber-500/20 to-amber-500/5 text-amber-900",
  },
  {
    label: "Conversion Efficiency",
    value: formatPercent(site.efficiency),
    detail: `Avg AC voltage ${formatVoltage(site.avgAcVoltage)}`,
    icon: Activity,
    tone: "from-emerald-500/20 to-emerald-500/5 text-emerald-900",
  },
  {
    label: "Daily Yield",
    value: formatEnergy(site.dailyYieldKwh),
    detail: `Total AC current ${formatCurrent(site.totalAcCurrent)}`,
    icon: ChartColumn,
    tone: "from-violet-500/15 to-violet-500/5 text-violet-900",
  },
  {
    label: "Active Devices",
    value: `${site.activeDevices}`,
    detail: `${site.totalDevices - site.activeDevices} not producing`,
    icon: BatteryCharging,
    tone: "from-cyan-500/15 to-cyan-500/5 text-cyan-900",
  },
  {
    label: "Open Alerts",
    value: `${site.alarmCount}`,
    detail: site.alarmCount > 0 ? "Needs operator attention" : "Fleet is stable",
    icon: AlertTriangle,
    tone: "from-rose-500/20 to-rose-500/5 text-rose-900",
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
            className={`rounded-[24px] border border-white/60 bg-gradient-to-br ${card.tone} p-5 shadow-[0_18px_40px_rgba(15,23,42,0.05)]`}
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
              <div className="rounded-2xl bg-white/75 p-3 shadow-sm">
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
