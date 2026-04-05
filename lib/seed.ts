import {
  AlertRecord,
  DashboardPayload,
  DeviceSnapshot,
  SiteHistoryPoint,
  SiteSnapshot,
} from "@/lib/types";

const now = new Date();

const hoursAgo = (value: number) =>
  new Date(now.getTime() - value * 60 * 60 * 1000).toISOString();

const minutesAgo = (value: number) =>
  new Date(now.getTime() - value * 60 * 1000).toISOString();

const plantId = "kyiv-oblast-plant";

export const seedSiteSnapshot: SiteSnapshot = {
  plantId,
  plantName: 'Plant "Kyiv Region"',
  recordedAt: minutesAgo(1),
  totalDcPower: 42100,
  totalAcPower: 38900,
  avgDcVoltage: 604.2,
  avgAcVoltage: 229.7,
  totalAcCurrent: 168.4,
  activeDevices: 3,
  totalDevices: 4,
  alarmCount: 2,
  dailyYieldKwh: 182.4,
  efficiency: 92.4,
  capabilities: {
    hasGridMeter: false,
    hasBattery: false,
    hasEvCharger: false,
    hasTariffConfig: false,
    hasSavingsAnalytics: false,
    hasCo2Tracking: false,
  },
  deferred: {
    savings: {
      value: null,
      status: "planned",
      note: "Requires tariff setup and import/export meter telemetry.",
    },
    co2Reduction: {
      value: null,
      status: "planned",
      note: "Will activate once savings-grade energy accounting is available.",
    },
    gridImportExport: {
      value: null,
      status: "not_connected",
      note: "Needs a grid meter or utility feed in the driver.",
    },
    homeLoad: {
      value: null,
      status: "not_connected",
      note: "Can be derived once plant output and grid telemetry are both present.",
    },
    battery: {
      value: null,
      status: "not_connected",
      note: "Battery SOC and power are not exposed by the current driver yet.",
    },
    evCharger: {
      value: null,
      status: "not_connected",
      note: "EV charging telemetry will appear after charger support is added.",
    },
  },
};

export const seedDevices: DeviceSnapshot[] = [
  {
    plantId,
    deviceId: "plant-a-inverter-1",
    name: "plant-a / Huawei SUN2000 [1]",
    sourceEndpoint: "plant-a",
    sourceSlaveId: 1,
    driverType: "Huawei",
    deviceType: "inverter",
    status: "online",
    recordedAt: minutesAgo(1),
    dcVoltage: 612.4,
    dcCurrent: 21.1,
    dcPower: 12910,
    acVoltage: 230.1,
    acCurrent: 18.5,
    acPower: 11780,
    errorCode: null,
    dailyYieldKwh: 57.4,
    lastPeriodAvgPower: 11420,
  },
  {
    plantId,
    deviceId: "plant-a-inverter-2",
    name: "plant-a / Huawei SUN2000 [2]",
    sourceEndpoint: "plant-a",
    sourceSlaveId: 2,
    driverType: "Huawei",
    deviceType: "inverter",
    status: "online",
    recordedAt: minutesAgo(1),
    dcVoltage: 608.8,
    dcCurrent: 19.6,
    dcPower: 11930,
    acVoltage: 229.6,
    acCurrent: 17.8,
    acPower: 10980,
    errorCode: null,
    dailyYieldKwh: 54.8,
    lastPeriodAvgPower: 10610,
  },
  {
    plantId,
    deviceId: "plant-b-inverter-7",
    name: "plant-b / Fronius SunSpec Device [7]",
    sourceEndpoint: "plant-b",
    sourceSlaveId: 7,
    driverType: "SunSpec",
    deviceType: "inverter",
    status: "warning",
    recordedAt: minutesAgo(3),
    dcVoltage: 591.5,
    dcCurrent: 25.8,
    dcPower: 15260,
    acVoltage: 229.3,
    acCurrent: 23.2,
    acPower: 13540,
    errorCode: "1",
    dailyYieldKwh: 63.9,
    lastPeriodAvgPower: 12990,
  },
  {
    plantId,
    deviceId: "plant-b-inverter-9",
    name: "plant-b / Generic Device 9",
    sourceEndpoint: "plant-b",
    sourceSlaveId: 9,
    driverType: "Generic",
    deviceType: "inverter",
    status: "offline",
    recordedAt: minutesAgo(28),
    dcVoltage: null,
    dcCurrent: null,
    dcPower: null,
    acVoltage: null,
    acCurrent: null,
    acPower: null,
    errorCode: null,
    dailyYieldKwh: 6.3,
    lastPeriodAvgPower: 0,
  },
];

export const seedSiteHistory: SiteHistoryPoint[] = Array.from(
  { length: 24 },
  (_, index) => {
    const hoursBack = 23 - index;
    const solarWindow = Math.max(0, 1 - Math.abs(index - 13) / 8);
    const totalDcPowerAvg = Math.round(46000 * solarWindow);
    const totalAcPowerAvg = Math.round(totalDcPowerAvg * 0.92);
    const dailyYieldKwh = Number((index * 7.6).toFixed(2));

    return {
      plantId,
      bucketStart: hoursAgo(hoursBack),
      bucketSize: "1h",
      totalDcPowerAvg,
      totalAcPowerAvg,
      dailyYieldKwh,
    };
  }
);

export const seedAlerts: AlertRecord[] = [
  {
    id: "alert-device-7",
    plantId,
    severity: "warning",
    state: "open",
    type: "device_fault",
    message: "plant-b / Fronius SunSpec Device [7] reports an active fault bit.",
    deviceId: "plant-b-inverter-7",
    triggeredAt: minutesAgo(3),
  },
  {
    id: "alert-device-9",
    plantId,
    severity: "critical",
    state: "open",
    type: "telemetry_stale",
    message: "plant-b / Generic Device 9 has not reported telemetry for 28 minutes.",
    deviceId: "plant-b-inverter-9",
    triggeredAt: minutesAgo(28),
  },
  {
    id: "alert-grid-planned",
    plantId,
    severity: "info",
    state: "open",
    type: "feature_gap",
    message: "Grid meter telemetry is not connected yet. Import/export and savings remain disabled.",
    triggeredAt: hoursAgo(6),
  },
];

export const seedDashboardPayload: DashboardPayload = {
  site: seedSiteSnapshot,
  devices: seedDevices,
  history: seedSiteHistory,
  alerts: seedAlerts,
};
