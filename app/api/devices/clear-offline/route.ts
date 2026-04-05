import { NextResponse } from "next/server";
import { clearDevicesByIds } from "@/lib/repository";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let payload: { plantId?: string; deviceIds?: string[] };

  try {
    payload = (await request.json()) as { plantId?: string; deviceIds?: string[] };
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const plantId = payload.plantId?.trim();
  const deviceIds = Array.isArray(payload.deviceIds) ? payload.deviceIds : [];

  if (!plantId) {
    return NextResponse.json({ error: "plantId is required" }, { status: 422 });
  }

  const cleared = await clearDevicesByIds(plantId, deviceIds);
  return NextResponse.json({ cleared }, { status: 200 });
}
