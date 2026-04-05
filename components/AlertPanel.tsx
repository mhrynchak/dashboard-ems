import {
  AlertTriangle,
  BellOff,
  BellRing,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { AlertRecord } from "@/lib/types";
import { formatTimestamp } from "@/lib/utils";

interface Props {
  alerts: AlertRecord[];
  totalOpenAlerts?: number;
  alertsEnabled?: boolean;
  onToggleAlerts?: () => void;
}

const severityClass: Record<AlertRecord["severity"], string> = {
  info: "border-sky-200/80 bg-sky-50/80 text-sky-900",
  warning: "border-amber-200/80 bg-amber-50/80 text-amber-900",
  critical: "border-rose-200/80 bg-rose-50/80 text-rose-900",
};

export default function AlertPanel({
  alerts,
  totalOpenAlerts,
  alertsEnabled = true,
  onToggleAlerts,
}: Props) {
  const openAlerts = alerts.filter((alert) => alert.state === "open");
  const displayedAlerts = openAlerts.slice(0, 8);
  const criticalCount = openAlerts.filter((alert) => alert.severity === "critical").length;
  const warningCount = openAlerts.filter((alert) => alert.severity === "warning").length;
  const infoCount = openAlerts.filter((alert) => alert.severity === "info").length;
  const visibleCount = displayedAlerts.length;
  const totalCount = totalOpenAlerts ?? openAlerts.length;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm xl:sticky xl:top-6 xl:h-[34rem] xl:self-start">
      <div className="mb-6 flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">
            Health
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
            Active alerts
          </h2>
        </div>
        <button
          type="button"
          aria-label={alertsEnabled ? "Mute alerts" : "Enable alerts"}
          onClick={onToggleAlerts}
          className={`cursor-pointer rounded-full border p-2 transition ${
            alertsEnabled
              ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
              : "border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100"
          }`}
        >
          {alertsEnabled ? (
            <BellRing className="h-4 w-4" />
          ) : (
            <BellOff className="h-4 w-4" />
          )}
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-3">
        <SummaryCard label="Critical" value={criticalCount} tone="rose" />
        <SummaryCard label="Warning" value={warningCount} tone="amber" />
        <SummaryCard label="Info" value={infoCount} tone="sky" />
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-slate-400" />
          {totalCount > 0 ? `${totalCount} open issue${totalCount === 1 ? "" : "s"}` : "System stable"}
        </div>
        {totalCount > visibleCount && (
          <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 shadow-sm">
            Showing latest {visibleCount}
          </span>
        )}
      </div>

      <div className="scrollbar-none mt-4 xl:max-h-[20.5rem] xl:overflow-y-auto xl:pr-1">
        <div className="space-y-3">
          {displayedAlerts.map((alert) => (
            <article
              key={alert.id}
              className={`rounded-lg border px-4 py-4 ${severityClass[alert.severity]}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold leading-6">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{alert.message}</span>
                  </div>
                  <div className="mt-2 text-xs opacity-80">
                    {alert.deviceId ?? "plant-wide"} · {formatTimestamp(alert.triggeredAt)}
                  </div>
                </div>
                <span className="rounded-full bg-white/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]">
                  {alert.severity}
                </span>
              </div>
            </article>
          ))}

          {displayedAlerts.length === 0 && (
            <div className="flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-4 text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              No open alerts right now.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function SummaryCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "rose" | "amber" | "sky";
}) {
  const toneClass = {
    rose: "border-rose-200 bg-rose-50 text-rose-900",
    amber: "border-amber-200 bg-amber-50 text-amber-900",
    sky: "border-sky-200 bg-sky-50 text-sky-900",
  };

  return (
    <div className={`rounded-lg border px-4 py-3 ${toneClass[tone]}`}>
      <div className="text-[11px] font-semibold uppercase tracking-[0.16em] opacity-75">
        {label}
      </div>
      <div className="mt-2 text-2xl font-semibold tracking-tight">{value}</div>
    </div>
  );
}
