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
    return { status: "error", message: "날짜를 선택해 줘." };
  }

  if (new Date(breakupDate) > new Date()) {
    return { status: "error", message: "아직 오지 않은 날짜야." };
  }

  // 예상 회복 기간은 선택 — 비워두면 null(코드가 기본 60일로 폴백).
  const recoveryRaw = String(formData.get("expected_recovery_days") ?? "").trim();
  const recoveryDays = recoveryRaw ? Number.parseInt(recoveryRaw, 10) : NaN;
  const expectedRecoveryDays =
    Number.isFinite(recoveryDays) && recoveryDays > 0 ? recoveryDays : null;

  const { supabase } = await requireUser();

  const { error } = await supabase.from("breakups").insert({
    breakup_date: breakupDate,
    expected_recovery_days: expectedRecoveryDays,
  });

  if (error) {
    console.error("registerBreakupDate failed:", error);
    return { status: "error", message: "저장하지 못했어. 다시 시도해 줘." };
  }

  redirect("/");
}
