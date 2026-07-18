"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";

export type OnboardingState = { status: "idle" | "error"; message?: string };

export async function registerBreakupDate(
  _prevState: OnboardingState,
  formData: FormData,
): Promise<OnboardingState> {
  const breakupDate = String(formData.get("breakup_date") ?? "");

  if (!breakupDate) {
    return { status: "error", message: "날짜를 선택해 주세요." };
  }

  if (new Date(breakupDate) > new Date()) {
    return { status: "error", message: "아직 오지 않은 날짜예요." };
  }

  const { supabase } = await requireUser();

  const { error } = await supabase
    .from("breakups")
    .insert({ breakup_date: breakupDate });

  if (error) {
    console.error("registerBreakupDate failed:", error);
    return { status: "error", message: "저장하지 못했어요. 다시 시도해 주세요." };
  }

  redirect("/");
}
