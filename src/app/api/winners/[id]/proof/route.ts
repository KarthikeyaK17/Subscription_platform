import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const profile = await requireAuth();
  const { id } = await params;

  return NextResponse.json({
    data: {
      winnerId: id,
      uploadPath: `winner-proofs/${profile.id}/${id}.jpg`,
      status: "proof_submitted",
    },
  });
}
