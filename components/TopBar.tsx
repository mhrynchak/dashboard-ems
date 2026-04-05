import { Clock3, Database, Gauge, Router } from "lucide-react";
import { SiteSnapshot } from "@/lib/types";
import { formatTimestamp } from "@/lib/utils";

interface Props {
  site: SiteSnapshot;
}

export default function TopBar({ site }: Props) {
  const capabilityCount = Object.values(site.capabilities).filter(Boolean).length;

  return (
    <div className="rounded-[28px] border border-white/60 bg-white/80 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">
            Dashboard New
          </p>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950 md:text-5xl">
              {site.plantName}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 md:text-base">
              Plant monitoring first: live inverter fleet health, production trends,
              and a clean path toward full EMS features as the Modbus driver grows.
            </p>
          </div>
        </div>

        <div className="grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <Clock3 className="h-4 w-4 text-sky-700" />
            <div>
              <div className="text-xs uppercase text-slate-500">Last Update</div>
              <div className="font-medium">{formatTimestamp(site.recordedAt)}</div>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <Gauge className="h-4 w-4 text-emerald-700" />
            <div>
              <div className="text-xs uppercase text-slate-500">Driver Focus</div>
              <div className="font-medium">Inverter fleet + site totals</div>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <Database className="h-4 w-4 text-amber-700" />
            <div>
              <div className="text-xs uppercase text-slate-500">Storage</div>
              <div className="font-medium">MongoDB with seed fallback</div>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <Router className="h-4 w-4 text-violet-700" />
            <div>
              <div className="text-xs uppercase text-slate-500">Active EMS Modules</div>
              <div className="font-medium">{capabilityCount} connected today</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
