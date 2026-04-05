"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AlertPanel from "@/components/AlertPanel";
import DeferredModules from "@/components/DeferredModules";
import DeviceFleet from "@/components/DeviceFleet";
import OverviewCards from "@/components/OverviewCards";
import PageHeader from "@/components/PageHeader";
import SidebarNav from "@/components/SidebarNav";
import SiteHistoryChart from "@/components/SiteHistoryChart";
import TopBar from "@/components/TopBar";
import { DashboardPayload } from "@/lib/types";

interface Props {
  initialData: DashboardPayload;
}

export type DashboardLanguage = "en" | "ua";

function mergeStableSiteAnalytics(
  previous: DashboardPayload,
  next: DashboardPayload
): DashboardPayload {
  const preserveDerivedAnalytics =
    next.site.activeDevices === 0 &&
    previous.site.activeDevices > 0 &&
    previous.site.moneySaved !== null &&
    previous.site.co2ReducedKg !== null;

  return {
    ...next,
    site: {
      ...next.site,
      moneySaved: preserveDerivedAnalytics
        ? previous.site.moneySaved
        : next.site.moneySaved ?? previous.site.moneySaved ?? null,
      co2ReducedKg: preserveDerivedAnalytics
        ? previous.site.co2ReducedKg
        : next.site.co2ReducedKg ?? previous.site.co2ReducedKg ?? null,
    },
  };
}

export default function PlantDashboard({ initialData }: Props) {
  const [data, setData] = useState(initialData);
  const [language, setLanguage] = useState<DashboardLanguage>("en");
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [clearingOffline, setClearingOffline] = useState(false);
  const alertAudioRef = useRef<HTMLAudioElement | null>(null);
  const hasInitializedCriticalAlertsRef = useRef(false);
  const previousCriticalAlertIdsRef = useRef<string[]>([]);

  const criticalAlertIds = useMemo(
    () =>
      data.alerts
        .filter((alert) => alert.state === "open" && alert.severity === "critical")
        .map((alert) => alert.id)
        .sort(),
    [data.alerts]
  );

  const refreshDashboard = useCallback(async () => {
    setRefreshing(true);
    try {
      const response = await fetch("/api/dashboard", { cache: "no-store" });
      if (!response.ok) {
        return;
      }

      const payload = (await response.json()) as DashboardPayload;
      setData((current) => mergeStableSiteAnalytics(current, payload));
    } catch (error) {
      console.error("Failed to refresh dashboard data", error);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(async () => {
      await refreshDashboard();
    }, 10000);

    return () => clearInterval(interval);
  }, [refreshDashboard]);

  useEffect(() => {
    const storedLanguage = window.localStorage.getItem("dashboard-language");
    if (storedLanguage === "en" || storedLanguage === "ua") {
      setLanguage(storedLanguage);
    }

    const storedAlertsEnabled = window.localStorage.getItem("dashboard-alerts-enabled");
    if (storedAlertsEnabled === "false") {
      setAlertsEnabled(false);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem("dashboard-language", language);
    document.documentElement.lang = language === "ua" ? "uk" : "en";
  }, [language]);

  useEffect(() => {
    window.localStorage.setItem(
      "dashboard-alerts-enabled",
      alertsEnabled ? "true" : "false"
    );
  }, [alertsEnabled]);

  useEffect(() => {
    alertAudioRef.current = new Audio("/alert.mp3");
    alertAudioRef.current.preload = "auto";

    const primeAudio = () => {
      if (!alertAudioRef.current) {
        return;
      }

      alertAudioRef.current
        .play()
        .then(() => {
          if (!alertAudioRef.current) {
            return;
          }

          alertAudioRef.current.pause();
          alertAudioRef.current.currentTime = 0;
        })
        .catch(() => {
          // Ignore: this first interaction is only to unlock later playback.
        });
    };

    window.addEventListener("pointerdown", primeAudio, { once: true });
    window.addEventListener("keydown", primeAudio, { once: true });

    return () => {
      window.removeEventListener("pointerdown", primeAudio);
      window.removeEventListener("keydown", primeAudio);
      if (alertAudioRef.current) {
        alertAudioRef.current.pause();
        alertAudioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const previousIds = previousCriticalAlertIdsRef.current;
    if (!hasInitializedCriticalAlertsRef.current) {
      hasInitializedCriticalAlertsRef.current = true;
      previousCriticalAlertIdsRef.current = criticalAlertIds;
      return;
    }

    const hasNewCriticalAlert = criticalAlertIds.some((id) => !previousIds.includes(id));
    previousCriticalAlertIdsRef.current = criticalAlertIds;

    if (!hasNewCriticalAlert || !alertAudioRef.current || !alertsEnabled) {
      return;
    }

    alertAudioRef.current.currentTime = 0;
    alertAudioRef.current.play().catch((error) => {
      console.warn("Alert audio playback was blocked by the browser", error);
    });
  }, [alertsEnabled, criticalAlertIds]);

  const clearOfflineDevices = useCallback(async () => {
    const offlineDeviceIds = data.devices
      .filter((device) => device.status === "offline")
      .map((device) => device.deviceId);

    if (!offlineDeviceIds.length) {
      return;
    }

    setClearingOffline(true);
    try {
      await fetch("/api/devices/clear-offline", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          plantId: data.site.plantId,
          deviceIds: offlineDeviceIds,
        }),
      });
      await refreshDashboard();
    } catch (error) {
      console.error("Failed to clear offline devices", error);
    } finally {
      setClearingOffline(false);
    }
  }, [data.devices, data.site.plantId, refreshDashboard]);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="flex min-h-screen">
        <SidebarNav site={data.site} />

        <div className="min-w-0 flex-1">
          <PageHeader
            site={data.site}
            language={language}
            alertsEnabled={alertsEnabled}
            refreshing={refreshing}
            onToggleLanguage={() =>
              setLanguage((current) => (current === "en" ? "ua" : "en"))
            }
            onToggleAlerts={() => setAlertsEnabled((current) => !current)}
            onRefresh={refreshDashboard}
          />

          <main className="overflow-y-auto">
            <div className="mx-auto max-w-[1600px] space-y-6 p-4 md:p-6">
              <div id="overview">
                <TopBar site={data.site} />
              </div>
              <div id="services">
                <DeferredModules site={data.site} />
              </div>
              <OverviewCards site={data.site} />
              <div className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
                <div id="trends" className="min-w-0">
                  <SiteHistoryChart history={data.history} />
                </div>
                <AlertPanel
                  alerts={data.alerts}
                  totalOpenAlerts={data.site.alarmCount}
                  alertsEnabled={alertsEnabled}
                  onToggleAlerts={() => setAlertsEnabled((current) => !current)}
                />
              </div>
              <div id="fleet">
                <DeviceFleet
                  devices={data.devices}
                  onClearOffline={clearOfflineDevices}
                  clearingOffline={clearingOffline}
                />
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
