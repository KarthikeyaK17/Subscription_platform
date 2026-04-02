import { NextResponse } from "next/server";
import { getRecentScores } from "@/lib/data/repositories";
import { requireAdmin } from "@/lib/auth/session";

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    
    if (!userId) return NextResponse.json({ error: "Missing userId" }, { status: 400 });

    const scores = await getRecentScores(userId);
    return NextResponse.json({ scores });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Error" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = await request.json();
    const { userId, scores } = body as { userId: string, scores: { id: string, stablefordScore: number }[] };

    if (!userId || !scores) return NextResponse.json({ error: "Missing data" }, { status: 400 });

    const { updateBulkUserScores } = await import("@/lib/data/repositories");
    await updateBulkUserScores(userId, scores);

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Error" }, { status: 500 });
  }
}
