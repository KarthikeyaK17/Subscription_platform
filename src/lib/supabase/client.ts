import { createBrowserClient } from "@supabase/ssr";
import { env, isDemoMode } from "@/lib/env";

export function createSupabaseBrowserClient() {
  if (isDemoMode) return null;

  return createBrowserClient(
    env.NEXT_PUBLIC_SUPABASE_URL!,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ??
      env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
