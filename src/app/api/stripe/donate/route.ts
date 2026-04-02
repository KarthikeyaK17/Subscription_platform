import { NextResponse } from "next/server";
import { getStripeClient } from "@/lib/stripe/client";
import { env } from "@/lib/env";
import { getCurrentProfile } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const stripe = getStripeClient();
    if (!stripe) throw new Error("Stripe not configured");

    const body = await request.json();
    const { amountCents, charityId, charityName } = body;

    const profile = await getCurrentProfile();

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `Direct Donation to ${charityName}`,
              description: "100% of this donation goes directly to the charity via Fairway for Good.",
            },
            unit_amount: amountCents,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${env.NEXT_PUBLIC_APP_URL}/dashboard?donation=success`,
      cancel_url: `${env.NEXT_PUBLIC_APP_URL}/charities`,
      metadata: {
        userId: profile?.id ?? "anonymous",
        charityId,
        type: "one_off_donation",
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Error" }, { status: 500 });
  }
}
