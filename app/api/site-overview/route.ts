import { NextResponse } from "next/server";
import { upsertSiteSnapshot } from "@/lib/repository";
import { SiteSnapshot } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let payload: SiteSnapshot;

  try {
    payload = (await request.json()) as SiteSnapshot;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  if (!payload.plantId || !payload.plantName || !payload.recordedAt) {
    return NextResponse.json(
      { error: "plantId, plantName, and recordedAt are required" },
      { status: 422 }
    );
  }

  await upsertSiteSnapshot(payload);

  return NextResponse.json({ updated: true }, { status: 201 });
}
