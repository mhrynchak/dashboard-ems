import { NextResponse } from "next/server";
import { upsertDevices } from "@/lib/repository";
import { DeviceSnapshot } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let payload: DeviceSnapshot[];

  try {
    const raw = (await request.json()) as DeviceSnapshot | DeviceSnapshot[];
    payload = Array.isArray(raw) ? raw : [raw];
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  if (!payload.length) {
    return NextResponse.json({ error: "No devices provided" }, { status: 422 });
  }

  const validDevices = payload.filter(
    (device) => device.plantId && device.deviceId && device.name && device.recordedAt
  );

  if (!validDevices.length) {
    return NextResponse.json(
      { error: "No valid device records found" },
      { status: 422 }
    );
  }

  await upsertDevices(validDevices);

  return NextResponse.json({ updated: validDevices.length }, { status: 201 });
}
