import { LoginForm } from "@/components/forms/login-form";
import { Card } from "@/components/ui/card";
import { isDemoMode } from "@/lib/env";

export default async function LoginPage({
  searchParams,
}: {
  searchParams?: Promise<{ redirectTo?: string }>;
}) {
  const redirectTo = ((await searchParams) ?? {}).redirectTo ?? "/dashboard";
  return (
    <main className="page-shell flex min-h-[70vh] items-center justify-center pt-10">
      <Card className="w-full max-w-lg rounded-[32px] p-8">
        <p className="eyebrow">Login</p>
        <h1 className="mt-4 text-4xl font-semibold">Welcome back</h1>
        <p className="mt-3 text-sm leading-7 text-muted">
          {isDemoMode
            ? "Demo mode is active because Supabase env vars are not configured yet. Use the member and admin routes directly to preview the product."
            : "Sign in with your Supabase email/password account to access member or admin routes."}
        </p>
        <LoginForm redirectTo={redirectTo} />
      </Card>
    </main>
  );
}
