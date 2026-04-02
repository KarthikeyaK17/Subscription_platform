import { Resend } from "resend";
import { env } from "@/lib/env";

let resendClient: Resend | null = null;

export function getResendClient() {
  if (!env.RESEND_API_KEY) return null;

  if (!resendClient) {
    resendClient = new Resend(env.RESEND_API_KEY);
  }

  return resendClient;
}

export async function sendEmail({
  to,
  subject,
  html,
  from = "Fairway for Good <noreply@fairwayforgood.com>",
}: {
  to: string;
  subject: string;
  html: string;
  from?: string;
}) {
  const resend = getResendClient();
  if (!resend) {
    console.warn("Resend client not configured. Email not sent.");
    return;
  }

  try {
    await resend.emails.send({ from, to, subject, html });
  } catch (err) {
    console.error("Failed to send email:", err);
  }
}
