"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { SiteHistoryPoint } from "@/lib/types";
import { formatEnergy, formatPower } from "@/lib/utils";

interface Props {
  history: SiteHistoryPoint[];
}

const chartData = (history: SiteHistoryPoint[]) =>
  history.map((point) => ({
    ...point,
    label: new Date(point.bucketStart).toLocaleTimeString("uk-UA", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  }));

export default function SiteHistoryChart({ history }: Props) {
  const data = chartData(history);

  return (
    <section className="rounded-[28px] border border-white/60 bg-white/85 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">
            Site Trends
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
            Production history
          </h2>
        </div>
        <p className="max-w-xl text-sm text-slate-600">
          Aggregated DC power, AC power, and daily yield over the recent operating window.
        </p>
      </div>

      {data.length > 0 ? (
        <div className="h-[360px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="acGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0f766e" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="#0f766e" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="dcGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1d4ed8" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#1d4ed8" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
              <XAxis dataKey="label" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip
                contentStyle={{
                  borderRadius: 16,
                  borderColor: "#cbd5e1",
                  backgroundColor: "rgba(255,255,255,0.96)",
                }}
                formatter={(value: number, name: string) => {
                  if (name === "Daily Yield") {
                    return [formatEnergy(value), name];
                  }
                  return [formatPower(value), name];
                }}
              />
              <Area
                type="monotone"
                dataKey="totalDcPowerAvg"
                name="DC Power"
                stroke="#1d4ed8"
                strokeWidth={2}
                fill="url(#dcGradient)"
              />
              <Area
                type="monotone"
                dataKey="totalAcPowerAvg"
                name="AC Power"
                stroke="#0f766e"
                strokeWidth={2}
                fill="url(#acGradient)"
              />
              <Area
                type="monotone"
                dataKey="dailyYieldKwh"
                name="Daily Yield"
                stroke="#a855f7"
                strokeWidth={2}
                fillOpacity={0}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="flex h-[360px] items-center justify-center rounded-[24px] border border-dashed border-slate-300 bg-slate-50/70 text-slate-500">
          No production history is available yet.
        </div>
      )}
    </section>
  );
}
