import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { scoreSchema } from "@/lib/validations";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireAuth();
  const body = await request.json();
  const parsed = scoreSchema.partial().parse(body);
  const { id } = await params;

  return NextResponse.json({
    data: {
      id,
      ...parsed,
      updated: true,
    },
  });
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireAuth();
  const { id } = await params;

  return NextResponse.json({
    data: {
      id,
      deleted: true,
    },
  });
}
