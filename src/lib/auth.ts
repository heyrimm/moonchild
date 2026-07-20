import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  return { supabase, user };
}

export async function requireBreakup() {
  const { supabase, user } = await requireUser();

  const { data: breakup } = await supabase
    .from("breakups")
    .select("breakup_date, expected_recovery_days")
    .maybeSingle();

  if (!breakup) redirect("/onboarding");

  return { supabase, user, breakup };
}
