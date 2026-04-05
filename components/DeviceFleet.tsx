import { AlertCircle, CheckCircle2, PlugZap, ServerCrash } from "lucide-react";
import { DeviceSnapshot } from "@/lib/types";
import {
  formatCurrent,
  formatEnergy,
  formatPercent,
  formatPower,
  formatShortTime,
  formatVoltage,
} from "@/lib/utils";

interface Props {
  devices: DeviceSnapshot[];
  onClearOffline?: () => Promise<void> | void;
  clearingOffline?: boolean;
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

export default function DeviceFleet({
  devices,
  onClearOffline,
  clearingOffline = false,
}: Props) {
  const orderedDevices = [...devices].sort((a, b) => {
    const slaveDiff = a.sourceSlaveId - b.sourceSlaveId;
    if (slaveDiff !== 0) {
      return slaveDiff;
    }

    return a.name.localeCompare(b.name);
  });

  const onlineCount = devices.filter((device) => device.status === "online").length;
  const warningCount = devices.filter((device) => device.status === "warning").length;
  const offlineCount = devices.filter((device) => device.status === "offline").length;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">
            Device Fleet
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
            Live device status
          </h2>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2 text-xs text-slate-600">
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-semibold text-emerald-700">
            {onlineCount} online
          </span>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-semibold text-amber-700">
            {warningCount} warning
          </span>
          <span className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 font-semibold text-rose-700">
            {offlineCount} offline
          </span>
          <button
            type="button"
            onClick={() => onClearOffline?.()}
            disabled={!offlineCount || clearingOffline}
            className="cursor-pointer rounded-full border border-slate-300 bg-white px-3 py-1 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {clearingOffline ? "Clearing..." : "Clear offline devices"}
          </button>
        </div>
      </div>

      <div className="grid gap-4">
        {orderedDevices.map((device) => {
          const status = statusMeta[device.status];
          const StatusIcon = status.icon;
          const metrics = [
            { label: "AC Power", value: formatPower(device.acPower) },
            { label: "DC Power", value: formatPower(device.dcPower) },
            {
              label: "AC Voltage / Current",
              value: `${formatVoltage(device.acVoltage)} / ${formatCurrent(device.acCurrent)}`,
            },
            {
              label: "DC Voltage / Current",
              value: `${formatVoltage(device.dcVoltage)} / ${formatCurrent(device.dcCurrent)}`,
            },
            { label: "Daily Yield", value: formatEnergy(device.dailyYieldKwh) },
            { label: "Last Avg Power", value: formatPower(device.lastPeriodAvgPower) },
            { label: "Grid Exchange", value: formatPower(device.meterActivePower) },
            { label: "Battery SOC", value: formatPercent(device.batterySoc) },
            { label: "Battery Power", value: formatPower(device.batteryPower) },
          ].filter((metric) => metric.value !== "N/A");

          return (
            <article
              key={device.deviceId}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 transition hover:bg-slate-50"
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
                {metrics.map((metric) => (
                  <Metric key={metric.label} label={metric.label} value={metric.value} />
                ))}
              </div>
            </article>
          );
        })}

        {orderedDevices.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/80 px-5 py-10 text-center text-slate-500">
            No devices have reported telemetry yet.
          </div>
        )}
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white bg-white px-4 py-3">
      <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
        {label}
      </div>
      <div className="mt-2 text-base font-semibold text-slate-900">{value}</div>
    </div>
  );
}
