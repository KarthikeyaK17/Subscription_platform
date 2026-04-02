import { NextResponse } from "next/server";
import { createCheckoutSession } from "@/lib/stripe/service";
import { checkoutSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = checkoutSchema.parse(body);
  const session = await createCheckoutSession(parsed.planId);

  return NextResponse.json({ data: session });
}
