"use client";

import { Bell, BellOff, HelpCircle, RefreshCw, Settings } from "lucide-react";
import { useMemo, useState } from "react";
import { SiteSnapshot } from "@/lib/types";
import type { DashboardLanguage } from "@/components/PlantDashboard";

interface Props {
  site: SiteSnapshot;
  language: DashboardLanguage;
  alertsEnabled: boolean;
  refreshing: boolean;
  onToggleLanguage: () => void;
  onToggleAlerts: () => void;
  onRefresh: () => Promise<void> | void;
}

const copy = {
  en: {
    back: "← Back to plants",
    helpTitle: "Dashboard help",
    helpBody:
      "Use Overview for plant KPIs, Services for grid and battery metrics, Trends for history, and Devices for per-inverter details.",
    settingsTitle: "Quick settings",
    soundLabel: "Alert sound",
    languageLabel: "Language",
  },
  ua: {
    back: "← Назад до станцій",
    helpTitle: "Довідка",
    helpBody:
      "Overview показує KPI станції, Services - мережу та батарею, Trends - історію, Devices - деталі по інверторах.",
    settingsTitle: "Швидкі налаштування",
    soundLabel: "Звук тривог",
    languageLabel: "Мова",
  },
} as const;

export default function PageHeader({
  site,
  language,
  alertsEnabled,
  refreshing,
  onToggleLanguage,
  onToggleAlerts,
  onRefresh,
}: Props) {
  const [showHelp, setShowHelp] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const text = useMemo(() => copy[language], [language]);

  return (
    <header className="border-b border-slate-200 bg-white px-4 py-4 md:px-6">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4">
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="cursor-pointer text-sm text-slate-500 transition hover:text-slate-900"
          >
            {text.back}
          </button>
          <div className="mt-1 truncate text-sm font-medium text-slate-900 lg:hidden">
            {site.plantName}
          </div>
        </div>

        <div className="relative flex items-center gap-2 md:gap-3">
          <button
            type="button"
            onClick={onToggleLanguage}
            className="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            {language === "en" ? "ENG" : "UA"}
          </button>
          <IconButton
            label={text.helpTitle}
            active={showHelp}
            onClick={() => {
              setShowHelp((current) => !current);
              setShowSettings(false);
            }}
          >
            <HelpCircle className="h-5 w-5 text-slate-600" />
          </IconButton>
          <IconButton label="Refresh" onClick={onRefresh} active={refreshing}>
            <RefreshCw
              className={`h-5 w-5 text-slate-600 ${refreshing ? "animate-spin" : ""}`}
            />
          </IconButton>
          <IconButton
            label={alertsEnabled ? "Mute alerts" : "Enable alerts"}
            onClick={onToggleAlerts}
            active={alertsEnabled}
          >
            {alertsEnabled ? (
              <Bell className="h-5 w-5 text-slate-600" />
            ) : (
              <BellOff className="h-5 w-5 text-slate-600" />
            )}
          </IconButton>
          <IconButton
            label={text.settingsTitle}
            active={showSettings}
            onClick={() => {
              setShowSettings((current) => !current);
              setShowHelp(false);
            }}
          >
            <Settings className="h-5 w-5 text-slate-600" />
          </IconButton>

          {showHelp && (
            <FloatingPanel title={text.helpTitle}>
              <p>{text.helpBody}</p>
            </FloatingPanel>
          )}

          {showSettings && (
            <FloatingPanel title={text.settingsTitle}>
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <span>{text.languageLabel}</span>
                  <button
                    type="button"
                    onClick={onToggleLanguage}
                    className="cursor-pointer rounded-lg border border-slate-300 px-3 py-1 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    {language === "en" ? "ENG" : "UA"}
                  </button>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span>{text.soundLabel}</span>
                  <button
                    type="button"
                    onClick={onToggleAlerts}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      alertsEnabled
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-200 text-slate-700"
                    } cursor-pointer`}
                  >
                    {alertsEnabled ? "On" : "Off"}
                  </button>
                </div>
              </div>
            </FloatingPanel>
          )}
        </div>
      </div>
    </header>
  );
}

function IconButton({
  children,
  label,
  active = false,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void | Promise<void>;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`cursor-pointer rounded-lg p-2 transition hover:bg-slate-100 ${
        active ? "bg-slate-100" : ""
      }`}
    >
      {children}
    </button>
  );
}

function FloatingPanel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="absolute right-0 top-[calc(100%+0.75rem)] z-20 w-80 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600 shadow-xl">
      <div className="mb-2 text-sm font-semibold text-slate-900">{title}</div>
      {children}
    </div>
  );
}
