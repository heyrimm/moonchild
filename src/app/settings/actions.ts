"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { copy } from "@/lib/copy";

export type SettingsState = { status: "idle" | "error" | "saved"; message?: string };

export async function updateRecoveryDays(
  _prevState: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  // 비워서 저장하면 null — 기본 속도(DEFAULT_RECOVERY_DAYS)로 되돌린다.
  // 예상일을 언제든 다시 잡을 수 있어야 한다(지나도 실패가 아니다).
  const raw = String(formData.get("expected_recovery_days") ?? "").trim();
  const parsed = raw ? Number.parseInt(raw, 10) : NaN;
  const value = Number.isFinite(parsed) && parsed > 0 ? parsed : null;

  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("breakups")
    .update({ expected_recovery_days: value })
    .eq("user_id", user.id);

  if (error) {
    return { status: "error", message: copy.settings.error };
  }

  revalidatePath("/settings");
  revalidatePath("/");
  return { status: "saved" };
}
