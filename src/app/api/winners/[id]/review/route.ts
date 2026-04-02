import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const body = (await request.json().catch(() => ({}))) as {
    status?: "approved" | "rejected";
    rejectionReason?: string;
  };
  const { id } = await params;

  return NextResponse.json({
    data: {
      id,
      status: body.status ?? "approved",
      rejectionReason: body.rejectionReason ?? null,
    },
  });
}
