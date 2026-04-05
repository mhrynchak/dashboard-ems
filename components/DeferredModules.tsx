import { Battery, CarFront, Coins, Factory, Leaf, TowerControl } from "lucide-react";
import { SiteSnapshot } from "@/lib/types";
import { formatCurrency, formatMassKg, formatPercent, formatPower } from "@/lib/utils";

interface Props {
  site: SiteSnapshot;
}

const stateClass = {
  available: "border-emerald-200 bg-emerald-50 text-emerald-800",
  planned: "border-amber-200 bg-amber-50 text-amber-800",
  not_connected: "border-slate-200 bg-slate-50 text-slate-700",
};

const stateLabel = {
  available: "Live",
  planned: "Planned",
  not_connected: "Awaiting telemetry",
};

function gridSummary(site: SiteSnapshot): string {
  if (site.gridExportPower && site.gridExportPower > 0) {
    return `Exporting ${formatPower(site.gridExportPower)}`;
  }

  if (site.gridImportPower && site.gridImportPower > 0) {
    return `Importing ${formatPower(site.gridImportPower)}`;
  }

  if (site.gridImportPower === 0 && site.gridExportPower === 0) {
    return "Balanced with grid";
  }

  return "N/A";
}

function batterySummary(site: SiteSnapshot): string {
  if (site.batteryPower === null || site.batteryPower === undefined) {
    return "Power unavailable";
  }

  if (site.batteryPower > 0) {
    return `Discharging at ${formatPower(site.batteryPower)}`;
  }

  if (site.batteryPower < 0) {
    return `Charging at ${formatPower(Math.abs(site.batteryPower))}`;
  }

  return "Battery idle";
}

const moduleCards = (site: SiteSnapshot) => [
  {
    label: "Savings",
    icon: Coins,
    state: site.deferred.savings,
    value: formatCurrency(site.moneySaved),
    description: site.deferred.savings.note,
  },
  {
    label: "CO2 Reduction",
    icon: Leaf,
    state: site.deferred.co2Reduction,
    value: formatMassKg(site.co2ReducedKg),
    description: site.deferred.co2Reduction.note,
  },
  {
    label: "Grid Import / Export",
    icon: TowerControl,
    state: site.deferred.gridImportExport,
    value: gridSummary(site),
    description: site.deferred.gridImportExport.note,
  },
  {
    label: "Home Load",
    icon: Factory,
    state: site.deferred.homeLoad,
    value: formatPower(site.homeLoadPower),
    description: site.deferred.homeLoad.note,
  },
  {
    label: "Battery SOC / Power",
    icon: Battery,
    state: site.deferred.battery,
    value: formatPercent(site.batterySoc),
    description:
      site.deferred.battery.status === "available"
        ? batterySummary(site)
        : site.deferred.battery.note,
  },
  {
    label: "EV Charger Flow",
    icon: CarFront,
    state: site.deferred.evCharger,
    value: "N/A",
    description: site.deferred.evCharger.note,
  },
];

export default function DeferredModules({ site }: Props) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">
            Energy Services
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
            Site energy services
          </h2>
        </div>
        <p className="max-w-xl text-sm text-slate-600">
          Live metering, storage, and derived analytics are shown here as they become available.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {moduleCards(site).map((module) => {
          const Icon = module.icon;
          return (
            <article
              key={module.label}
              className={`rounded-xl border p-5 ${stateClass[module.state.status]}`}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.18em] opacity-80">
                    {stateLabel[module.state.status]}
                  </div>
                  <h3 className="mt-2 text-lg font-semibold">{module.label}</h3>
                </div>
                <div className="rounded-2xl bg-white/80 p-3">
                  <Icon className="h-5 w-5" />
                </div>
              </div>

              <div className="mt-5 text-2xl font-semibold tracking-tight">
                {module.value}
              </div>
              <p className="mt-3 text-sm opacity-90">{module.description}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
