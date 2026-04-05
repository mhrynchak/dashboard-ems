import { AlertCircle, CheckCircle2, PlugZap, ServerCrash } from "lucide-react";
import { DeviceSnapshot } from "@/lib/types";
import {
  formatCurrent,
  formatEnergy,
  formatPower,
  formatShortTime,
  formatVoltage,
} from "@/lib/utils";

interface Props {
  devices: DeviceSnapshot[];
}

const statusMeta = {
  online: {
    label: "Online",
    icon: CheckCircle2,
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  warning: {
    label: "Warning",
    icon: AlertCircle,
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  offline: {
    label: "Offline",
    icon: ServerCrash,
    className: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

export default function DeviceFleet({ devices }: Props) {
  const orderedDevices = [...devices].sort((a, b) => {
    const rank = { online: 0, warning: 1, offline: 2 };
    const rankDiff = rank[a.status] - rank[b.status];
    if (rankDiff !== 0) {
      return rankDiff;
    }
    return a.name.localeCompare(b.name);
  });

  const onlineCount = devices.filter((device) => device.status === "online").length;
  const warningCount = devices.filter((device) => device.status === "warning").length;
  const offlineCount = devices.filter((device) => device.status === "offline").length;

  return (
    <section className="rounded-[28px] border border-white/60 bg-white/85 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">
            Device Fleet
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
            Live device status
          </h2>
        </div>
        <div className="flex flex-wrap gap-2 text-xs text-slate-600">
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-semibold text-emerald-700">
            {onlineCount} online
          </span>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-semibold text-amber-700">
            {warningCount} warning
          </span>
          <span className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 font-semibold text-rose-700">
            {offlineCount} offline
          </span>
        </div>
      </div>

      <div className="grid gap-4">
        {orderedDevices.map((device) => {
          const status = statusMeta[device.status];
          const StatusIcon = status.icon;

          return (
            <article
              key={device.deviceId}
              className="rounded-[24px] border border-slate-200 bg-slate-50/80 p-5"
            >
              <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-lg font-semibold text-slate-950">
                      {device.name}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${status.className}`}
                    >
                      <StatusIcon className="h-3.5 w-3.5" />
                      {status.label}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs text-slate-600">
                    <span className="rounded-full bg-white px-3 py-1">
                      Endpoint: {device.sourceEndpoint}
                    </span>
                    <span className="rounded-full bg-white px-3 py-1">
                      Slave ID: {device.sourceSlaveId}
                    </span>
                    <span className="rounded-full bg-white px-3 py-1">
                      Driver: {device.driverType}
                    </span>
                    <span className="rounded-full bg-white px-3 py-1">
                      Type: {device.deviceType}
                    </span>
                    <span className="rounded-full bg-white px-3 py-1">
                      Updated: {formatShortTime(device.recordedAt)}
                    </span>
                  </div>
                </div>

                <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-medium text-slate-600 shadow-sm">
                  <PlugZap className="h-4 w-4 text-sky-700" />
                  Error code: {device.errorCode ?? "None"}
                </div>
              </div>

              <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                <Metric label="AC Power" value={formatPower(device.acPower)} />
                <Metric label="DC Power" value={formatPower(device.dcPower)} />
                <Metric label="AC Voltage / Current" value={`${formatVoltage(device.acVoltage)} / ${formatCurrent(device.acCurrent)}`} />
                <Metric label="DC Voltage / Current" value={`${formatVoltage(device.dcVoltage)} / ${formatCurrent(device.dcCurrent)}`} />
                <Metric label="Daily Yield" value={formatEnergy(device.dailyYieldKwh)} />
                <Metric label="Last Avg Power" value={formatPower(device.lastPeriodAvgPower)} />
              </div>
            </article>
          );
        })}

        {orderedDevices.length === 0 && (
          <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50/80 px-5 py-10 text-center text-slate-500">
            No devices have reported telemetry yet.
          </div>
        )}
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white bg-white px-4 py-3">
      <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
        {label}
      </div>
      <div className="mt-2 text-base font-semibold text-slate-900">{value}</div>
    </div>
  );
}
