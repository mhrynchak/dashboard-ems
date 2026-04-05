import {
  Building2,
  DollarSign,
  Home,
  Router,
  Zap,
} from "lucide-react";
import { SiteSnapshot } from "@/lib/types";

interface Props {
  site: SiteSnapshot;
}

export default function SidebarNav({ site }: Props) {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:self-start lg:flex-col">
      <div className="border-b border-slate-200 px-6 py-6">
        <div className="text-xl font-bold tracking-tight text-slate-950">SUNSPEC</div>
        <div className="mt-1 text-sm text-slate-500">Energy Console</div>
      </div>

      <div className="px-4 py-5">
        <div className="mb-4 rounded-xl bg-teal-500 px-4 py-3 text-white shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Zap className="h-4 w-4" />
            SunSpec Energy
          </div>
          <div className="mt-1 text-xs text-teal-50/90">
            Plant overview, services, trends, and fleet status
          </div>
        </div>

        <nav className="space-y-1">
          <a
            href="#overview"
            className="flex items-center gap-3 rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-900"
          >
            <Home className="h-4 w-4" />
            Overview
          </a>
          <a
            href="#services"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
          >
            <DollarSign className="h-4 w-4" />
            Services
          </a>
          <a
            href="#trends"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
          >
            <Router className="h-4 w-4" />
            Trends
          </a>
          <a
            href="#fleet"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
          >
            <Building2 className="h-4 w-4" />
            Devices
          </a>
        </nav>
      </div>

      <div className="mt-auto border-t border-slate-200 px-4 py-4">
        <div className="text-xs text-slate-400">Active plant</div>
        <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
          <div className="text-sm font-medium text-slate-900">{site.plantName}</div>
          <div className="mt-1 text-xs text-slate-500">{site.plantId}</div>
        </div>
      </div>
    </aside>
  );
}
