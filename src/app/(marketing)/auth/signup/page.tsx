import { SignupForm } from "@/components/forms/signup-form";
import { Card } from "@/components/ui/card";
import { listCharities } from "@/lib/data/repositories";

export default async function SignupPage() {
  const charities = await listCharities();

  return (
    <main className="page-shell flex min-h-[70vh] items-center justify-center pt-10">
      <Card className="w-full max-w-2xl rounded-[32px] p-8">
        <p className="eyebrow">Signup</p>
        <h1 className="mt-4 text-4xl font-semibold">Create your impact profile</h1>
        <p className="mt-3 text-sm leading-7 text-muted">
          Signup collects core profile data, the default charity, and the minimum 10% contribution so the
          account can move straight into checkout.
        </p>
        <SignupForm charities={charities} />
      </Card>
    </main>
  );
}
