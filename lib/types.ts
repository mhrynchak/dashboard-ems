export type DeviceStatus = "online" | "offline" | "warning";
export type DeviceType = "inverter" | "meter" | "battery" | "evcharger" | "unknown";
export type DriverType = "SunSpec" | "Huawei" | "Generic" | "Unknown";
export type BucketSize = "5m" | "15m" | "1h" | "1d";
export type AlertSeverity = "info" | "warning" | "critical";
export type AlertState = "open" | "resolved";

export interface PlantCapabilities {
  hasGridMeter: boolean;
  hasBattery: boolean;
  hasEvCharger: boolean;
  hasTariffConfig: boolean;
  hasSavingsAnalytics: boolean;
  hasCo2Tracking: boolean;
}

export interface DeferredMetricState {
  value: number | null;
  status: "available" | "planned" | "not_connected";
  note: string;
}

export interface SiteSnapshot {
  plantId: string;
  plantName: string;
  recordedAt: string;
  totalDcPower: number;
  totalAcPower: number;
  avgDcVoltage: number | null;
  avgAcVoltage: number | null;
  totalAcCurrent: number | null;
  activeDevices: number;
  totalDevices: number;
  alarmCount: number;
  dailyYieldKwh: number;
  gridImportPower: number | null;
  gridExportPower: number | null;
  homeLoadPower: number | null;
  batteryPower: number | null;
  batterySoc: number | null;
  moneySaved: number | null;
  co2ReducedKg: number | null;
  efficiency: number | null;
  capabilities: PlantCapabilities;
  deferred: {
    savings: DeferredMetricState;
    co2Reduction: DeferredMetricState;
    gridImportExport: DeferredMetricState;
    homeLoad: DeferredMetricState;
    battery: DeferredMetricState;
    evCharger: DeferredMetricState;
  };
}

export interface DeviceSnapshot {
  plantId: string;
  deviceId: string;
  name: string;
  sourceEndpoint: string;
  sourceSlaveId: number;
  driverType: DriverType;
  deviceType: DeviceType;
  status: DeviceStatus;
  recordedAt: string;
  dcVoltage: number | null;
  dcCurrent: number | null;
  dcPower: number | null;
  acVoltage: number | null;
  acCurrent: number | null;
  acPower: number | null;
  meterActivePower: number | null;
  batterySoc: number | null;
  batteryPower: number | null;
  errorCode: string | null;
  dailyYieldKwh: number | null;
  lastPeriodAvgPower: number | null;
}

export interface SiteHistoryPoint {
  plantId: string;
  bucketStart: string;
  bucketSize: BucketSize;
  totalDcPowerAvg: number;
  totalAcPowerAvg: number;
  dailyYieldKwh: number;
}

export interface AlertRecord {
  id: string;
  plantId: string;
  severity: AlertSeverity;
  state: AlertState;
  type: string;
  message: string;
  deviceId?: string;
  triggeredAt: string;
}

export interface DashboardPayload {
  site: SiteSnapshot;
  devices: DeviceSnapshot[];
  history: SiteHistoryPoint[];
  alerts: AlertRecord[];
}
