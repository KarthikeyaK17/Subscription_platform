import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { publishDraw } from "@/lib/data/repositories";
import { drawPublishSchema } from "@/lib/validations";

export async function POST(request: Request) {
  await requireAdmin();
  const body = await request.json();
  const parsed = drawPublishSchema.parse(body);
  const data = await publishDraw(parsed.drawId, parsed.mode);

  return NextResponse.json({ data });
}
