import { headers } from "next/headers";
import { adminProfile, demoProfile } from "@/lib/data/demo-data";
import { isDemoMode } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/domain";

async function ensureProfile(user: {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
}) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const fallbackValues = {
    id: user.id,
    full_name: String(user.user_metadata?.full_name ?? ""),
    role: "user",
    country_code: "US",
    preferred_currency: "USD",
    selected_charity_id:
      typeof user.user_metadata?.selected_charity_id === "string"
        ? user.user_metadata.selected_charity_id
        : null,
    charity_percentage: Number(user.user_metadata?.charity_percentage ?? 10),
    marketing_opt_in: false,
  };

  let { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();

  if (!data) {
    const insertResult = await supabase
      .from("profiles")
      .upsert(fallbackValues, { onConflict: "id" })
      .select("*")
      .single();

    data = insertResult.data ?? null;
  }

  return data;
}

export async function getCurrentProfile(): Promise<Profile | null> {
  if (isDemoMode) {
    const headerStore = await headers();
    return headerStore.get("x-demo-role") === "admin" ? adminProfile : demoProfile;
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const data = await ensureProfile({
    id: user.id,
    email: user.email,
    user_metadata: user.user_metadata,
  });

  if (!data) return null;

  return {
    id: data.id,
    email: user.email ?? "",
    fullName: data.full_name ?? "",
    role: data.role,
    countryCode: data.country_code ?? "US",
    preferredCurrency: data.preferred_currency ?? "USD",
    selectedCharityId: data.selected_charity_id,
    charityPercentage: Number(data.charity_percentage),
    marketingOptIn: Boolean(data.marketing_opt_in),
  };
}

export async function requireAuth() {
  const profile = await getCurrentProfile();
  if (!profile) {
    throw new Error("Authentication required");
  }
  return profile;
}

export async function requireAdmin() {
  const profile = await requireAuth();
  if (profile.role !== "admin") {
    throw new Error("Admin access required");
  }
  return profile;
}

export async function requireActiveSubscription() {
  const profile = await requireAuth();
  
  if (isDemoMode) return profile;

  const supabase = await createSupabaseServerClient();
  if (!supabase) return profile;

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("status")
    .eq("user_id", profile.id)
    .eq("status", "active")
    .maybeSingle();

  if (!subscription) {
    throw new Error("Active subscription required. Please subscribe to continue.");
  }

  return profile;
}
