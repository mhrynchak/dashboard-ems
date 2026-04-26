import { Db } from "mongodb";
import { getDatabase } from "@/lib/mongodb";
import { seedDashboardPayload } from "@/lib/seed";
import {
  AlertRecord,
  DashboardPayload,
  DeviceSnapshot,
  SiteHistoryPoint,
  SiteSnapshot,
} from "@/lib/types";

type MemoryStore = DashboardPayload;

const TELEMETRY_STALE_MS = 15 * 1000;

const globalStore = globalThis as typeof globalThis & {
  dashboardMemory?: MemoryStore;
};

function cloneSeed(): MemoryStore {
  return {
    ...structuredClone(seedDashboardPayload),
    history: [],
  };
}

function getMemoryStore(): MemoryStore {
  if (!globalStore.dashboardMemory) {
    globalStore.dashboardMemory = cloneSeed();
  }

  return globalStore.dashboardMemory;
}

function telemetryAgeMs(recordedAt: string, now = Date.now()): number {
  const timestamp = new Date(recordedAt).getTime();
  if (Number.isNaN(timestamp)) {
    return Number.POSITIVE_INFINITY;
  }

  return Math.max(0, now - timestamp);
}

function isTelemetryStale(recordedAt: string, now = Date.now()): boolean {
  return telemetryAgeMs(recordedAt, now) >= TELEMETRY_STALE_MS;
}

function ageLabel(recordedAt: string, now = Date.now()): string {
  const ageMs = telemetryAgeMs(recordedAt, now);
  const minutes = Math.max(1, Math.floor(ageMs / 60000));
  return `${minutes} minute${minutes === 1 ? "" : "s"}`;
}

function withFreshnessFallback(
  site: SiteSnapshot,
  devices: DeviceSnapshot[],
  alerts: AlertRecord[]
): DashboardPayload {
  const now = Date.now();
  const openAlerts = alerts.filter((alert) => alert.state === "open");

  const derivedDevices = devices.map((device) =>
    isTelemetryStale(device.recordedAt, now)
      ? {
          ...device,
          status: "offline" as const,
          meterActivePower: null,
          batterySoc: null,
          batteryPower: null,
        }
      : device
  );

  const syntheticAlerts: AlertRecord[] = [];

  for (const device of derivedDevices) {
    if (!isTelemetryStale(device.recordedAt, now)) {
      continue;
    }

    const hasExistingTelemetryAlert = openAlerts.some(
      (alert) =>
        alert.deviceId === device.deviceId &&
        (alert.type === "telemetry_stale" || alert.type === "telemetry_offline")
    );

    if (hasExistingTelemetryAlert) {
      continue;
    }

    syntheticAlerts.push({
      id: `dashboard-stale-${device.deviceId}`,
      plantId: device.plantId,
      severity: "critical",
      state: "open",
      type: "telemetry_stale",
      message: `${device.name} has not reported telemetry for ${ageLabel(device.recordedAt, now)}.`,
      deviceId: device.deviceId,
      triggeredAt: device.recordedAt,
    });
  }

  if (isTelemetryStale(site.recordedAt, now)) {
    const hasPlantTelemetryAlert = openAlerts.some(
      (alert) => !alert.deviceId && alert.type === "telemetry_stale"
    );

    if (!hasPlantTelemetryAlert) {
      syntheticAlerts.push({
        id: `dashboard-stale-plant-${site.plantId}`,
        plantId: site.plantId,
        severity: "critical",
        state: "open",
        type: "telemetry_stale",
        message: `Plant telemetry has not been updated for ${ageLabel(site.recordedAt, now)}.`,
        triggeredAt: site.recordedAt,
      });
    }
  }

  const mergedOpenAlerts = [...openAlerts, ...syntheticAlerts].sort((a, b) =>
    b.triggeredAt.localeCompare(a.triggeredAt)
  );
  const visibleAlerts = mergedOpenAlerts.slice(0, 8);

  const activeDevices = derivedDevices.filter(
    (device) => device.status === "online" || device.status === "warning"
  ).length;
  const totalDevices = derivedDevices.length;
  const siteIsStale = isTelemetryStale(site.recordedAt, now);

  const derivedSite: SiteSnapshot = {
    ...site,
    totalAcPower: site.totalAcPower,
    totalDcPower: site.totalDcPower,
    avgDcVoltage: site.avgDcVoltage,
    avgAcVoltage: site.avgAcVoltage,
    totalAcCurrent: site.totalAcCurrent,
    gridImportPower: site.gridImportPower,
    gridExportPower: site.gridExportPower,
    homeLoadPower: site.homeLoadPower,
    batteryPower: site.batteryPower,
    batterySoc: site.batterySoc,
    // Keep day-level derived analytics visible even if live telemetry goes stale.
    moneySaved: site.moneySaved,
    co2ReducedKg: site.co2ReducedKg,
    efficiency: site.efficiency,
    activeDevices,
    totalDevices,
    alarmCount: siteIsStale
      ? mergedOpenAlerts.length
      : Math.max(site.alarmCount, mergedOpenAlerts.length),
  };

  return {
    site: derivedSite,
    devices: derivedDevices,
    history: [],
    alerts: visibleAlerts,
  };
}

async function withDatabase<T>(
  action: (db: Db) => Promise<T>,
  fallback: () => T | Promise<T>
): Promise<T> {
  const db = await getDatabase();
  if (!db) {
    return fallback();
  }

  return action(db);
}

async function resolvePlantId(
  db: Db,
  requestedPlantId: string
): Promise<string> {
  const requestedSite = await db
    .collection<SiteSnapshot>("site_latest")
    .findOne({ plantId: requestedPlantId }, { projection: { _id: 0, plantId: 1 } });

  if (requestedSite?.plantId) {
    return requestedPlantId;
  }

  const requestedDevice = await db
    .collection<DeviceSnapshot>("device_latest")
    .findOne({ plantId: requestedPlantId }, { projection: { _id: 0, plantId: 1 } });

  if (requestedDevice?.plantId) {
    return requestedPlantId;
  }

  const latestSite = await db
    .collection<SiteSnapshot>("site_latest")
    .find({}, { projection: { _id: 0, plantId: 1, recordedAt: 1 } })
    .sort({ recordedAt: -1 })
    .limit(1)
    .next();

  if (latestSite?.plantId) {
    return latestSite.plantId;
  }

  const latestDevice = await db
    .collection<DeviceSnapshot>("device_latest")
    .find({}, { projection: { _id: 0, plantId: 1, recordedAt: 1 } })
    .sort({ recordedAt: -1 })
    .limit(1)
    .next();

  if (latestDevice?.plantId) {
    return latestDevice.plantId;
  }

  return requestedPlantId;
}

export async function getDashboardPayload(
  plantId = seedDashboardPayload.site.plantId
): Promise<DashboardPayload> {
  return withDatabase(
    async (db) => {
      const resolvedPlantId = await resolvePlantId(db, plantId);
      const site =
        ((await db
          .collection<SiteSnapshot>("site_latest")
          .findOne({ plantId: resolvedPlantId }, { projection: { _id: 0 } })) ??
          seedDashboardPayload.site) as SiteSnapshot;

      const devices = await db
        .collection<DeviceSnapshot>("device_latest")
        .find({ plantId: resolvedPlantId })
        .project<DeviceSnapshot>({ _id: 0 })
        .sort({ status: 1, name: 1 })
        .toArray();

      const history = await db
        .collection<SiteHistoryPoint>("site_history")
        .find({ plantId: resolvedPlantId })
        .project<SiteHistoryPoint>({ _id: 0 })
        .sort({ bucketStart: -1 })
        .limit(96)
        .toArray();

      const alerts = await db
        .collection<AlertRecord>("alerts")
        .find({ plantId: resolvedPlantId, state: "open" })
        .project<AlertRecord>({ _id: 0 })
        .sort({ triggeredAt: -1 })
        .limit(8)
        .toArray();

      const orderedHistory = [...history].reverse();
      const derived = withFreshnessFallback(site, devices, alerts);

      return {
        ...derived,
        history: orderedHistory,
      };
    },
    () => {
      const store = getMemoryStore();
      const derived = withFreshnessFallback(
        store.site,
        [...store.devices].sort((a, b) => a.name.localeCompare(b.name)),
        [...store.alerts]
          .filter((alert) => alert.state === "open")
          .sort((a, b) => b.triggeredAt.localeCompare(a.triggeredAt))
      );

      return {
        ...derived,
        history: [...store.history].sort((a, b) =>
          a.bucketStart.localeCompare(b.bucketStart)
        ),
      };
    }
  );
}

export async function upsertSiteSnapshot(site: SiteSnapshot): Promise<void> {
  await withDatabase(
    async (db) => {
      const existing =
        await db
          .collection<SiteSnapshot>("site_latest")
          .findOne({ plantId: site.plantId }, { projection: { _id: 0 } });

      const shouldPreserveDerivedAnalytics =
        !!existing &&
        site.activeDevices === 0 &&
        existing.activeDevices > 0 &&
        (site.moneySaved === null || site.moneySaved === 0) &&
        (site.co2ReducedKg === null || site.co2ReducedKg === 0) &&
        ((existing.moneySaved ?? 0) > 0 || (existing.co2ReducedKg ?? 0) > 0);

      const nextSite: SiteSnapshot = shouldPreserveDerivedAnalytics
        ? {
            ...site,
            moneySaved: existing.moneySaved,
            co2ReducedKg: existing.co2ReducedKg,
          }
        : site;

      await db
        .collection<SiteSnapshot>("site_latest")
        .updateOne({ plantId: site.plantId }, { $set: nextSite }, { upsert: true });
    },
    () => {
      const store = getMemoryStore();
      const shouldPreserveDerivedAnalytics =
        site.activeDevices === 0 &&
        store.site.activeDevices > 0 &&
        (site.moneySaved === null || site.moneySaved === 0) &&
        (site.co2ReducedKg === null || site.co2ReducedKg === 0) &&
        ((store.site.moneySaved ?? 0) > 0 || (store.site.co2ReducedKg ?? 0) > 0);

      store.site = shouldPreserveDerivedAnalytics
        ? {
            ...site,
            moneySaved: store.site.moneySaved,
            co2ReducedKg: store.site.co2ReducedKg,
          }
        : site;
    }
  );
}

export async function upsertDevices(devices: DeviceSnapshot[]): Promise<void> {
  await withDatabase(
    async (db) => {
      const collection = db.collection<DeviceSnapshot>("device_latest");

      for (const device of devices) {
        await collection.updateOne(
          { plantId: device.plantId, deviceId: device.deviceId },
          { $set: device },
          { upsert: true }
        );
      }
    },
    () => {
      const store = getMemoryStore();
      const byId = new Map(store.devices.map((device) => [device.deviceId, device]));
      for (const device of devices) {
        byId.set(device.deviceId, device);
      }
      store.devices = Array.from(byId.values());
    }
  );
}

export async function clearDevicesByIds(
  plantId: string,
  deviceIds: string[]
): Promise<number> {
  const uniqueDeviceIds = [...new Set(deviceIds.filter(Boolean))];
  if (!uniqueDeviceIds.length) {
    return 0;
  }

  return withDatabase(
    async (db) => {
      const siteCollection = db.collection<SiteSnapshot>("site_latest");
      const existingSite =
        await siteCollection.findOne({ plantId }, { projection: { _id: 0 } });
      const deviceResult = await db.collection<DeviceSnapshot>("device_latest").deleteMany({
        plantId,
        deviceId: { $in: uniqueDeviceIds },
      });

      await db.collection<AlertRecord>("alerts").deleteMany({
        plantId,
        deviceId: { $in: uniqueDeviceIds },
      });

      const remainingDevices = await db
        .collection<DeviceSnapshot>("device_latest")
        .countDocuments({ plantId });

      if (existingSite && remainingDevices === 0) {
        await siteCollection.updateOne(
          { plantId },
          {
            $set: {
              ...existingSite,
              totalAcPower: 0,
              totalDcPower: 0,
              avgDcVoltage: null,
              avgAcVoltage: null,
              totalAcCurrent: null,
              activeDevices: 0,
              totalDevices: 0,
              alarmCount: 0,
              dailyYieldKwh: 0,
              gridImportPower: null,
              gridExportPower: null,
              homeLoadPower: null,
              batteryPower: null,
              batterySoc: null,
              efficiency: null,
            },
          }
        );
      }

      return deviceResult.deletedCount;
    },
    () => {
      const store = getMemoryStore();
      const beforeCount = store.devices.length;
      const toRemove = new Set(uniqueDeviceIds);
      store.devices = store.devices.filter(
        (device) => !(device.plantId === plantId && toRemove.has(device.deviceId))
      );
      store.alerts = store.alerts.filter(
        (alert) => !(alert.plantId === plantId && alert.deviceId && toRemove.has(alert.deviceId))
      );

      if (!store.devices.some((device) => device.plantId === plantId)) {
        store.site = {
          ...store.site,
          totalAcPower: 0,
          totalDcPower: 0,
          avgDcVoltage: null,
          avgAcVoltage: null,
          totalAcCurrent: null,
          activeDevices: 0,
          totalDevices: 0,
          alarmCount: 0,
          dailyYieldKwh: 0,
          gridImportPower: null,
          gridExportPower: null,
          homeLoadPower: null,
          batteryPower: null,
          batterySoc: null,
          efficiency: null,
        };
      }

      return beforeCount - store.devices.length;
    }
  );
}

export async function appendSiteHistory(points: SiteHistoryPoint[]): Promise<void> {
  await withDatabase(
    async (db) => {
      const collection = db.collection<SiteHistoryPoint>("site_history");
      for (const point of points) {
        await collection.updateOne(
          {
            plantId: point.plantId,
            bucketStart: point.bucketStart,
            bucketSize: point.bucketSize,
          },
          { $set: point },
          { upsert: true }
        );
      }
    },
    () => {
      const store = getMemoryStore();
      const byKey = new Map(
        store.history.map((point) => [
          `${point.bucketStart}:${point.bucketSize}`,
          point,
        ])
      );
      for (const point of points) {
        byKey.set(`${point.bucketStart}:${point.bucketSize}`, point);
      }
      store.history = Array.from(byKey.values());
    }
  );
}

export async function appendAlerts(alerts: AlertRecord[]): Promise<void> {
  await withDatabase(
    async (db) => {
      const collection = db.collection<AlertRecord>("alerts");
      for (const alert of alerts) {
        await collection.updateOne(
          { plantId: alert.plantId, id: alert.id },
          { $set: alert },
          { upsert: true }
        );
      }
    },
    () => {
      const store = getMemoryStore();
      const byId = new Map(store.alerts.map((alert) => [alert.id, alert]));
      for (const alert of alerts) {
        byId.set(alert.id, alert);
      }
      store.alerts = Array.from(byId.values());
    }
  );
}
