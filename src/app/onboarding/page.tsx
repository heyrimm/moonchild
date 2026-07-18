import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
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
          며칠째인지부터 알려주세요
        </h1>
        <p className="mt-2 text-sm text-moon-grey">
          이 날짜를 기준으로 글마다 D+n이 자동으로 붙어요. 나중에 방을
          찾을 때도 이 숫자가 기준이 돼요.
        </p>
      </div>
      <OnboardingForm />
    </main>
  );
}
