import { headers } from "next/headers";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { env } from "@/lib/env";
import { getStripeClient } from "@/lib/stripe/client";
import { findPlanByStripePriceId, upsertSubscription } from "@/lib/data/repositories";

export async function POST(request: Request) {
  const body = await request.text();
  const signature = (await headers()).get("stripe-signature") as string;

  const stripe = getStripeClient();
  if (!stripe || !env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Stripe not configured" }, { status: 500 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: `Webhook error: ${message}` }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const subscriptionId = session.subscription as string;
        const customerId = session.customer as string;
        const userId = session.metadata?.userId;

        if (!userId) break;

        const subscription = (await stripe.subscriptions.retrieve(subscriptionId)) as any;
        const plan = await findPlanByStripePriceId(subscription.items.data[0].price.id);

        if (plan) {
          await upsertSubscription({
            userId,
            stripeCustomerId: customerId,
            stripeSubscriptionId: subscriptionId,
            planId: plan.id,
            status: subscription.status as any,
            currentPeriodStart: new Date(subscription.current_period_start * 1000).toISOString(),
            currentPeriodEnd: new Date(subscription.current_period_end * 1000).toISOString(),
          });

          // Trigger Subscription Confirmation Email
          const { sendEmail } = await import("@/lib/email/service");
          const supabase = await (await import("@/lib/supabase/server")).createSupabaseServerClient();
          
          if (supabase) {
            const { data: profile } = await supabase
              .from("profiles")
              .select("email, full_name, charity_percentage, charities(name)")
              .eq("id", userId)
              .single();

            if (profile?.email) {
              await sendEmail({
                to: profile.email,
                subject: "Welcome to Fairway for Good!",
                html: `
                  <div style="font-family: sans-serif; color: #111;">
                    <h1>Great drive, ${profile.full_name}!</h1>
                    <p>Your subscription is now active. You're officially playing for a prize draw and supporting <strong>${(profile as any).charities?.name}</strong>.</p>
                    <p>Membership Level: <strong>${plan.name}</strong></p>
                    <p>Charity Contribution: <strong>${profile.charity_percentage}%</strong> of your subscription.</p>
                    <p>Log in to your dashboard to enter your latest Stableford scores and track the next draw.</p>
                    <a href="${env.NEXT_PUBLIC_APP_URL}/dashboard" style="display: inline-block; padding: 12px 24px; background: #FFB84F; color: #000; text-decoration: none; border-radius: 99px; font-weight: bold;">Go to Dashboard</a>
                  </div>
                `
              });
            }
          }
        }
        break;
      }

      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const subscription = event.data.object as any;
        const customerId = subscription.customer as string;
        
        const { getSubscriptionByStripeCustomerId } = await import("@/lib/data/repositories");
        const existing = await getSubscriptionByStripeCustomerId(customerId);
        if (!existing) break;

        const plan = await findPlanByStripePriceId(subscription.items.data[0].price.id);
        
        if (plan) {
          await upsertSubscription({
            userId: existing.userId,
            stripeCustomerId: customerId,
            stripeSubscriptionId: subscription.id,
            planId: plan.id,
            status: subscription.status as any,
            currentPeriodStart: new Date(subscription.current_period_start * 1000).toISOString(),
            currentPeriodEnd: new Date(subscription.current_period_end * 1000).toISOString(),
            cancelAtPeriodEnd: subscription.cancel_at_period_end,
            canceledAt: subscription.canceled_at ? new Date(subscription.canceled_at * 1000).toISOString() : undefined,
          });
        }
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Webhook processing failed", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
