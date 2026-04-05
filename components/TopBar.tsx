import { Activity, Clock3, Radar } from "lucide-react";
import { SiteSnapshot } from "@/lib/types";
import { formatTimestamp } from "@/lib/utils";

interface Props {
  site: SiteSnapshot;
}

export default function TopBar({ site }: Props) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 md:text-3xl">
              {site.plantName}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Real-time production, equipment health, and plant-wide operating visibility.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="#overview"
              className="rounded-lg border-b-2 border-teal-500 px-4 py-2 text-sm font-medium text-teal-600"
            >
              Overview
            </a>
            <a
              href="#services"
              className="rounded-lg px-4 py-2 text-sm text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              Services
            </a>
            <a
              href="#trends"
              className="rounded-lg px-4 py-2 text-sm text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              Trends
            </a>
            <a
              href="#fleet"
              className="rounded-lg px-4 py-2 text-sm text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              Devices
            </a>
          </div>
        </div>

        <div className="grid gap-3 text-sm text-slate-700 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <Clock3 className="h-4 w-4 text-sky-700" />
            <div>
              <div className="text-xs uppercase tracking-[0.14em] text-slate-500">
                Last Update
              </div>
              <div className="font-medium">{formatTimestamp(site.recordedAt)}</div>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <Activity className="h-4 w-4 text-emerald-700" />
            <div>
              <div className="text-xs uppercase tracking-[0.14em] text-slate-500">
                Status
              </div>
              <div className="font-medium">
                {site.activeDevices > 0 ? "Monitoring active" : "Waiting for telemetry"}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <Radar className="h-4 w-4 text-amber-700" />
            <div>
              <div className="text-xs uppercase tracking-[0.14em] text-slate-500">
                Plant ID
              </div>
              <div className="font-medium">{site.plantId}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
