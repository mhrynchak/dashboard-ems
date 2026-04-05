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
        .sort({ name: 1 })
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
        .find({ plantId })
        .project<AlertRecord>({ _id: 0 })
        .sort({ triggeredAt: -1 })
        .limit(20)
        .toArray();

      const orderedHistory = [...history].reverse();

      return {
        site,
        devices: devices.length ? devices : seedDashboardPayload.devices,
        history: orderedHistory.length ? orderedHistory : seedDashboardPayload.history,
        alerts: alerts.length ? alerts : seedDashboardPayload.alerts,
      };
    },
    () => {
      const store = getMemoryStore();
      return {
        site: store.site,
        devices: [...store.devices].sort((a, b) => a.name.localeCompare(b.name)),
        history: [...store.history].sort((a, b) =>
          a.bucketStart.localeCompare(b.bucketStart)
        ),
        alerts: [...store.alerts].sort((a, b) =>
          b.triggeredAt.localeCompare(a.triggeredAt)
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
