import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { getRecentScores, upsertUserScore } from "@/lib/data/repositories";
import { scoreSchema } from "@/lib/validations";

export async function GET() {
  const profile = await requireAuth();
  const data = await getRecentScores(profile.id);
  return NextResponse.json({ data });
}

export async function POST(request: Request) {
  const profile = await requireAuth();
  const body = await request.json();
  const parsed = scoreSchema.parse(body);
  const data = await upsertUserScore(profile.id, parsed);

  // Trigger Score Confirmation Email
  const { sendEmail } = await import("@/lib/email/service");
  await sendEmail({
    to: profile.email,
    subject: "Score Logged: Fairway for Good",
    html: `
      <div style="font-family: sans-serif; color: #111;">
        <h3>Nice round, ${profile.fullName}!</h3>
        <p>Your score of <strong>${parsed.stablefordScore}</strong> from <strong>${parsed.scoreDate}</strong> has been successfully logged.</p>
        <p>This score is now part of your rolling five and will be used in the next monthly draw.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" style="display: inline-block; padding: 10px 20px; background: #000; color: #fff; text-decoration: none; border-radius: 99px; font-weight: bold; margin-top: 10px;">View Dashboard</a>
      </div>
    `
  });

  return NextResponse.json({ data }, { status: 201 });
}
