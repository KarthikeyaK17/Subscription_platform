import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { simulateDraw } from "@/lib/data/repositories";

export async function POST(request: Request) {
  await requireAdmin();
  const body = (await request.json().catch(() => ({}))) as { mode?: "random" | "algorithmic" };
  const data = await simulateDraw(body.mode ?? "algorithmic");

  return NextResponse.json({ data });
}
