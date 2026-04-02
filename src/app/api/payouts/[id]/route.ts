import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { payoutSchema } from "@/lib/validations";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const body = await request.json();
  const parsed = payoutSchema.parse(body);
  const { id } = await params;

  return NextResponse.json({
    data: {
      id,
      ...parsed,
      updatedAt: new Date().toISOString(),
    },
  });
}
