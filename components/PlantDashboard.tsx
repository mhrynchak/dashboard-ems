"use client";

import { useEffect, useState } from "react";
import AlertPanel from "@/components/AlertPanel";
import DeferredModules from "@/components/DeferredModules";
import DeviceFleet from "@/components/DeviceFleet";
import OverviewCards from "@/components/OverviewCards";
import SiteHistoryChart from "@/components/SiteHistoryChart";
import TopBar from "@/components/TopBar";
import { DashboardPayload } from "@/lib/types";

interface Props {
  initialData: DashboardPayload;
}

export default function PlantDashboard({ initialData }: Props) {
  const [data, setData] = useState(initialData);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const response = await fetch("/api/dashboard", { cache: "no-store" });
        if (!response.ok) {
          return;
        }

        const payload = (await response.json()) as DashboardPayload;
        setData(payload);
      } catch (error) {
        console.error("Failed to refresh dashboard data", error);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.15),_transparent_30%),linear-gradient(180deg,_#f8fbff_0%,_#eef4f7_100%)] px-4 py-6 md:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <TopBar site={data.site} />
        <OverviewCards site={data.site} />
        <div className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
          <SiteHistoryChart history={data.history} />
          <AlertPanel alerts={data.alerts} totalOpenAlerts={data.site.alarmCount} />
        </div>
        <DeviceFleet devices={data.devices} />
        <DeferredModules site={data.site} />
      </div>
    </div>
  );
}
