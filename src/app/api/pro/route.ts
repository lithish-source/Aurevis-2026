import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { dualWrite } from "@/lib/report-server";

export const dynamic = "force-dynamic";

const PLANS: Record<string, { name: string; price: number; validity: string }> = {
  "pro-monthly": { name: "Chennai One Pro (Monthly)", price: 49, validity: "30 days · Pro access" },
  "pro-annual": { name: "Chennai One Pro (Annual)", price: 399, validity: "365 days · Pro access" },
};

// GET /api/pro?deviceId=...
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const deviceId = searchParams.get("deviceId")?.trim();
  if (!deviceId) {
    return NextResponse.json({ ok: true, isPro: false, plan: null });
  }

  try {
    const passes = (await db.passPurchase.findMany({
      where: { deviceId, status: "active" },
      orderBy: { createdAt: "desc" },
      take: 20,
    })) as Array<{ passId: string; name: string; createdAt: Date | string }>;

    const pro = passes.find((p) => p.passId.startsWith("pro-"));
    return NextResponse.json({
      ok: true,
      isPro: Boolean(pro),
      plan: pro?.passId ?? null,
      planName: pro?.name ?? null,
      since: pro ? new Date(pro.createdAt).toISOString() : null,
    });
  } catch {
    return NextResponse.json({ ok: true, isPro: false, plan: null });
  }
}

// POST /api/pro — activate Pro tier in Supabase
export async function POST(req: Request) {
  let body: { deviceId?: string; userId?: string; plan?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const deviceId = body.deviceId?.trim();
  const planId = body.plan && PLANS[body.plan] ? body.plan : "pro-monthly";
  const plan = PLANS[planId];

  if (!deviceId) {
    return NextResponse.json({ ok: false, error: "deviceId is required" }, { status: 400 });
  }

  const result = await dualWrite("passPurchase", "pass_purchases", {
    passId: planId,
    name: plan.name,
    price: plan.price,
    validity: plan.validity,
    userId: body.userId || null,
    deviceId,
    status: "active",
  });

  return NextResponse.json(
    {
      ok: true,
      isPro: true,
      plan: planId,
      planName: plan.name,
      supabase: result.supabase,
    },
    { status: 201 },
  );
}
