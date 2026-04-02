import { NextResponse } from "next/server";
import { getResendClient } from "@/lib/email/service";
import { requireAdmin } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    await requireAdmin();

    const { to, subject, html } = await request.json();

    if (!to || !subject || !html) {
      return NextResponse.json(
        { error: "Missing required fields: to, subject, html" },
        { status: 400 }
      );
    }

    const resend = getResendClient();

    if (!resend) {
      return NextResponse.json(
        { error: "Resend is not configured. Please add RESEND_API_KEY to .env.local" },
        { status: 500 }
      );
    }

    const { data, error } = await resend.emails.send({
      from: "Fairway for Good <onboarding@resend.dev>",
      to: [to],
      subject: subject,
      html: html,
    });

    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    const status = message.includes("auth") ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
