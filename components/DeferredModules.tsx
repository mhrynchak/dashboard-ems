import { Battery, CarFront, Coins, Factory, Leaf, TowerControl } from "lucide-react";
import { SiteSnapshot } from "@/lib/types";

interface Props {
  site: SiteSnapshot;
}

const moduleCards = (site: SiteSnapshot) => [
  {
    label: "Savings",
    icon: Coins,
    state: site.deferred.savings,
  },
  {
    label: "CO2 Reduction",
    icon: Leaf,
    state: site.deferred.co2Reduction,
  },
  {
    label: "Grid Import / Export",
    icon: TowerControl,
    state: site.deferred.gridImportExport,
  },
  {
    label: "Home Load",
    icon: Factory,
    state: site.deferred.homeLoad,
  },
  {
    label: "Battery SOC / Power",
    icon: Battery,
    state: site.deferred.battery,
  },
  {
    label: "EV Charger Flow",
    icon: CarFront,
    state: site.deferred.evCharger,
  },
];

const stateClass = {
  available: "border-emerald-200 bg-emerald-50 text-emerald-800",
  planned: "border-amber-200 bg-amber-50 text-amber-800",
  not_connected: "border-slate-200 bg-slate-50 text-slate-700",
};

export default function DeferredModules({ site }: Props) {
  return (
    <section className="rounded-[28px] border border-white/60 bg-white/85 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">
            EMS Expansion
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
            Future modules kept visible without fake data
          </h2>
        </div>
        <p className="max-w-xl text-sm text-slate-600">
          These sections stay in the product so the roadmap is clear, but they
          remain disabled until the driver exposes the needed telemetry.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {moduleCards(site).map((module) => {
          const Icon = module.icon;
          return (
            <article
              key={module.label}
              className={`rounded-[24px] border p-5 ${stateClass[module.state.status]}`}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.18em] opacity-80">
                    {module.state.status.replaceAll("_", " ")}
                  </div>
                  <h3 className="mt-2 text-lg font-semibold">{module.label}</h3>
                </div>
                <div className="rounded-2xl bg-white/80 p-3">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-4 text-sm opacity-90">{module.state.note}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
