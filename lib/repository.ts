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

const TELEMETRY_STALE_MS = 60 * 1000;

const globalStore = globalThis as typeof globalThis & {
  dashboardMemory?: MemoryStore;
};

function cloneSeed(): MemoryStore {
  return structuredClone(seedDashboardPayload);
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
  const totalDevices = derivedDevices.length || site.totalDevices;
  const siteIsStale = isTelemetryStale(site.recordedAt, now);

  const derivedSite: SiteSnapshot = {
    ...site,
    totalAcPower: siteIsStale ? 0 : site.totalAcPower,
    totalDcPower: siteIsStale ? 0 : site.totalDcPower,
    avgDcVoltage: siteIsStale ? null : site.avgDcVoltage,
    avgAcVoltage: siteIsStale ? null : site.avgAcVoltage,
    totalAcCurrent: siteIsStale ? null : site.totalAcCurrent,
    efficiency: siteIsStale ? null : site.efficiency,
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

export async function getDashboardPayload(
  plantId = seedDashboardPayload.site.plantId
): Promise<DashboardPayload> {
  return withDatabase(
    async (db) => {
      const site =
        ((await db
          .collection<SiteSnapshot>("site_latest")
          .findOne({ plantId }, { projection: { _id: 0 } })) ??
          seedDashboardPayload.site) as SiteSnapshot;

      const devices = await db
        .collection<DeviceSnapshot>("device_latest")
        .find({ plantId })
        .project<DeviceSnapshot>({ _id: 0 })
        .sort({ status: 1, name: 1 })
        .toArray();

      const history = await db
        .collection<SiteHistoryPoint>("site_history")
        .find({ plantId })
        .project<SiteHistoryPoint>({ _id: 0 })
        .sort({ bucketStart: -1 })
        .limit(96)
        .toArray();

      const alerts = await db
        .collection<AlertRecord>("alerts")
        .find({ plantId, state: "open" })
        .project<AlertRecord>({ _id: 0 })
        .sort({ triggeredAt: -1 })
        .limit(8)
        .toArray();

      const orderedHistory = [...history].reverse();
      const derived = withFreshnessFallback(site, devices, alerts);

      return {
        ...derived,
        history: orderedHistory.length ? orderedHistory : seedDashboardPayload.history,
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
      await db
        .collection<SiteSnapshot>("site_latest")
        .updateOne({ plantId: site.plantId }, { $set: site }, { upsert: true });
    },
    () => {
      const store = getMemoryStore();
      store.site = site;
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
