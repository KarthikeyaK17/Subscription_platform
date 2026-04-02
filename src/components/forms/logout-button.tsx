"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Button } from "@/components/ui/button";

export function LogoutButton() {
  const router = useRouter();

  async function onLogout() {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }

    router.push("/auth/login");
    router.refresh();
  }

  return (
    <Button variant="ghost" onClick={onLogout}>
      Log out
    </Button>
  );
}
