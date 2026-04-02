import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { updateUserProfile } from "@/lib/data/repositories";
import { charitySelectionSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const profile = await requireAuth();
  const body = await request.json();
  const parsed = charitySelectionSchema.parse(body);

  const data = await updateUserProfile(profile.id, {
    selectedCharityId: parsed.selectedCharityId,
    charityPercentage: parsed.charityPercentage,
  });

  return NextResponse.json({ data });
}
