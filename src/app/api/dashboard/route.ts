import { NextResponse } from "next/server";
import { getCurrentProfile } from "@/lib/auth/session";
import { getDashboardData } from "@/lib/data/repositories";

export async function GET() {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await getDashboardData(profile);
    return NextResponse.json({ data });
  } catch (err) {
    console.error("Dashboard data fetch failed:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
