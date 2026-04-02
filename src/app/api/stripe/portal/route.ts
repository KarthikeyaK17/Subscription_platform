import { NextResponse } from "next/server";
import { createBillingPortalSession } from "@/lib/stripe/service";

export async function POST() {
  const url = await createBillingPortalSession();
  return NextResponse.json({ data: { url } });
}
