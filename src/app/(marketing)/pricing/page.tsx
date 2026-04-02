import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getSubscriptionPlans } from "@/lib/data/repositories";

export default async function PricingPage() {
  const plans = await getSubscriptionPlans();

  return (
    <main className="page-shell space-y-8 pt-10">
      <div className="space-y-4">
        <p className="eyebrow">Pricing</p>
        <h1 className="text-5xl font-semibold">Subscribe for impact, not just access.</h1>
        <p className="max-w-3xl text-lg leading-8 text-muted">
          Choose a billing rhythm, direct your charity contribution, and enter the monthly draw once your
          subscription is active and your five scores are in place.
        </p>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        {plans.map((plan) => (
          <Card key={plan.id} className="rounded-[32px] p-8">
            <p className="eyebrow">{plan.billingInterval === "month" ? "Most flexible" : "Best value"}</p>
            <h2 className="mt-4 text-3xl font-semibold">{plan.name}</h2>
            <p className="mt-3 text-5xl font-semibold">
              ${(plan.unitAmount / 100).toFixed(2)}
              <span className="ml-2 text-base font-normal text-muted">/{plan.billingInterval}</span>
            </p>
            <div className="mt-6 space-y-4">
              {[
                "Stripe Checkout in test mode with currency-aware price mapping",
                "Access to monthly prize draws while subscription remains active",
                "Dashboard controls for charity switching, score updates, and payout tracking",
              ].map((feature) => (
                <div key={feature} className="flex gap-3 text-sm text-muted">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-[var(--color-sea)]" />
                  <p>{feature}</p>
                </div>
              ))}
            </div>
            <Button href="/auth/signup" className="mt-8 w-full justify-center">
              Choose {plan.name}
            </Button>
          </Card>
        ))}
      </div>
    </main>
  );
}
