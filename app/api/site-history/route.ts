import { NextResponse } from "next/server";
import { appendSiteHistory } from "@/lib/repository";
import { SiteHistoryPoint } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let payload: SiteHistoryPoint[];

  try {
    const raw = (await request.json()) as SiteHistoryPoint | SiteHistoryPoint[];
    payload = Array.isArray(raw) ? raw : [raw];
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  if (!payload.length) {
    return NextResponse.json({ error: "No history points provided" }, { status: 422 });
  }

  const validPoints = payload.filter(
    (point) => point.plantId && point.bucketStart && point.bucketSize
  );

  if (!validPoints.length) {
    return NextResponse.json(
      { error: "No valid history points found" },
      { status: 422 }
    );
  }

  await appendSiteHistory(validPoints);

  return NextResponse.json({ inserted: validPoints.length }, { status: 201 });
}
