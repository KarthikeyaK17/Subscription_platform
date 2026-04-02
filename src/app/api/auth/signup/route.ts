import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getResendClient } from "@/lib/email/service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, fullName, selectedCharityId, charityPercentage } = body;

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Demo mode" }, { status: 501 });
    }

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          selected_charity_id: selectedCharityId,
          charity_percentage: charityPercentage,
        },
      },
    });

    if (signUpError) throw signUpError;

    // Trigger Welcome Email via Resend
    const resend = getResendClient();
    if (resend) {
      await resend.emails.send({
        from: "Fairway for Good <onboarding@resend.dev>",
        to: [email],
        subject: "Welcome to Fairway for Good!",
        html: `
          <h1>Welcome, ${fullName}!</h1>
          <p>Thank you for joining Fairway for Good. Your subscription helps support your chosen charity while giving you a chance to win in our monthly draws.</p>
          <p>Next steps:
            <ul>
              <li>Enter your latest 5 golf scores in the dashboard.</li>
              <li>Wait for the next monthly draw to see if you win!</li>
            </ul>
          </p>
          <p>Best regards,<br/>The Fairway for Good Team</p>
        `,
      });
    }

    return NextResponse.json({ success: true, data });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Error" }, { status: 500 });
  }
}
