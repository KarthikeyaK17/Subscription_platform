import { env } from "@/lib/env";
import { getStripeClient } from "@/lib/stripe/client";
import { dashboardData, subscriptionPlans } from "@/lib/data/demo-data";

export async function createCheckoutSession(planId: string) {
  const plan = subscriptionPlans.find((entry) => entry.id === planId);
  if (!plan) {
    throw new Error("Plan not found");
  }

  const stripe = getStripeClient();
  if (!stripe) {
    return {
      url: `${env.NEXT_PUBLIC_APP_URL}/dashboard/subscription?checkout=demo`,
      sessionId: "demo_checkout_session",
    };
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    success_url: `${env.NEXT_PUBLIC_APP_URL}/dashboard?checkout=success`,
    cancel_url: `${env.NEXT_PUBLIC_APP_URL}/pricing?checkout=cancelled`,
    customer_email: dashboardData.profile.email,
    line_items: [
      {
        price: plan.stripePriceId,
        quantity: 1,
      },
    ],
    metadata: {
      userId: dashboardData.profile.id,
      planId: plan.id,
    },
  });

  return { url: session.url, sessionId: session.id };
}

export async function createBillingPortalSession() {
  const stripe = getStripeClient();
  if (!stripe) {
    return `${env.NEXT_PUBLIC_APP_URL}/dashboard/subscription?portal=demo`;
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: dashboardData.subscription.stripeCustomerId,
    return_url: `${env.NEXT_PUBLIC_APP_URL}/dashboard/subscription`,
  });

  return session.url;
}

export async function syncStripeSubscription(eventType: string) {
  return {
    ok: true,
    eventType,
    handledAt: new Date().toISOString(),
  };
}
