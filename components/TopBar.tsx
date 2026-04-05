import { Activity, Clock3, Radar, Router } from "lucide-react";
import { SiteSnapshot } from "@/lib/types";
import { formatTimestamp } from "@/lib/utils";

interface Props {
  site: SiteSnapshot;
}

export default function TopBar({ site }: Props) {
  const capabilityCount = Object.values(site.capabilities).filter(Boolean).length;

  return (
    <div className="rounded-[30px] border border-white/60 bg-white/85 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">
            EMS Dashboard
          </p>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950 md:text-5xl">
              {site.plantName}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 md:text-base">
              Real-time production, equipment health, and plant-wide operating visibility.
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
            <Activity className="h-4 w-4 text-emerald-700" />
            <div>
              <div className="text-xs uppercase text-slate-500">Operating Mode</div>
              <div className="font-medium">Live plant monitoring</div>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <Radar className="h-4 w-4 text-amber-700" />
            <div>
              <div className="text-xs uppercase text-slate-500">Plant ID</div>
              <div className="font-medium">{site.plantId}</div>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <Router className="h-4 w-4 text-violet-700" />
            <div>
              <div className="text-xs uppercase text-slate-500">Connected Modules</div>
              <div className="font-medium">{capabilityCount} connected today</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
