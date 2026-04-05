import { AlertTriangle, BellRing, CircleSlash } from "lucide-react";
import { AlertRecord } from "@/lib/types";
import { formatTimestamp } from "@/lib/utils";

interface Props {
  alerts: AlertRecord[];
}

const severityClass: Record<AlertRecord["severity"], string> = {
  info: "border-sky-200 bg-sky-50 text-sky-800",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  critical: "border-rose-200 bg-rose-50 text-rose-800",
};

export default function AlertPanel({ alerts }: Props) {
  return (
    <section className="rounded-[28px] border border-white/60 bg-white/85 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
      <div className="mb-6 flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">
            Alerts
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
            Actionable health signals
          </h2>
        </div>
        <BellRing className="h-5 w-5 text-slate-400" />
      </div>

      <div className="space-y-3">
        {alerts.map((alert) => (
          <article
            key={alert.id}
            className={`rounded-[22px] border px-4 py-4 ${severityClass[alert.severity]}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <AlertTriangle className="h-4 w-4" />
                  {alert.message}
                </div>
                <div className="mt-2 text-xs opacity-80">
                  {alert.type} · {alert.deviceId ?? "plant-wide"} · {formatTimestamp(alert.triggeredAt)}
                </div>
              </div>
              <span className="rounded-full bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]">
                {alert.state}
              </span>
            </div>
          </article>
        ))}

        {alerts.length === 0 && (
          <div className="flex items-center gap-3 rounded-[22px] border border-emerald-200 bg-emerald-50 px-4 py-4 text-emerald-800">
            <CircleSlash className="h-4 w-4" />
            No open alerts right now.
          </div>
        )}
      </div>
    </section>
  );
}
