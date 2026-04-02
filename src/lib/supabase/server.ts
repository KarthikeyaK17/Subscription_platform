import { cookies, headers } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { env, isDemoMode } from "@/lib/env";

export async function createSupabaseServerClient() {
  if (isDemoMode) return null;

  const cookieStore = await cookies();
  const headerStore = await headers();
  const authHeader = headerStore.get("Authorization");

  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    return createServerClient(
      env.NEXT_PUBLIC_SUPABASE_URL!,
      env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ?? env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
        cookies: {
          getAll() {
            return [];
          },
          setAll() {},
        },
      }
    );
  }

  return createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL!,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ?? env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    },
  );
}
