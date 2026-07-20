import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { copy } from "@/lib/copy";
import { OnboardingForm } from "./OnboardingForm";

export default async function OnboardingPage() {
  const { supabase } = await requireUser();

  const { data: breakup } = await supabase
    .from("breakups")
    .select("breakup_date")
    .maybeSingle();

  if (breakup) redirect("/");

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-8 px-6 py-16">
      <div>
        <h1 className="font-headline text-2xl text-text-soft">
          {copy.onboarding.breakupDateHero}
        </h1>
        <p className="mt-2 text-sm text-moon-grey">
          {copy.onboarding.breakupDateSub}
        </p>
      </div>
      <OnboardingForm />
    </main>
  );
}
