import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { simulateDraw } from "@/lib/data/repositories";

export async function POST(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (env.CRON_SECRET && authHeader !== `Bearer ${env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await simulateDraw("algorithmic");
  return NextResponse.json({ data });
}
