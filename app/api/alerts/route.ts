import { NextResponse } from "next/server";
import { appendAlerts } from "@/lib/repository";
import { AlertRecord } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let payload: AlertRecord[];

  try {
    const raw = (await request.json()) as AlertRecord | AlertRecord[];
    payload = Array.isArray(raw) ? raw : [raw];
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  if (!payload.length) {
    return NextResponse.json({ error: "No alerts provided" }, { status: 422 });
  }

  const validAlerts = payload.filter(
    (alert) => alert.id && alert.plantId && alert.message && alert.triggeredAt
  );

  if (!validAlerts.length) {
    return NextResponse.json(
      { error: "No valid alerts found" },
      { status: 422 }
    );
  }

  await appendAlerts(validAlerts);

  return NextResponse.json({ inserted: validAlerts.length }, { status: 201 });
}
