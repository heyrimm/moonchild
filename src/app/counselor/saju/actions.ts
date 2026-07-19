"use server";

import { redirect } from "next/navigation";
import { requireBreakup, requireUser } from "@/lib/auth";
import { daysSince } from "@/lib/moon";
import { todayKST } from "@/lib/date";
import { calculateSaju } from "@/lib/saju/calculate";
import { interpretSaju } from "@/lib/saju/interpret";

export type BirthInfoState = { status: "idle" | "error"; message?: string };

export async function registerBirthInfo(
  _prevState: BirthInfoState,
  formData: FormData,
): Promise<BirthInfoState> {
  const birthDate = String(formData.get("birth_date") ?? "");
  const birthTimeRaw = String(formData.get("birth_time") ?? "").trim();
  const calendarType = String(formData.get("calendar_type") ?? "solar");

  if (!birthDate) {
    return { status: "error", message: "생년월일을 입력해 줘." };
  }
  if (calendarType !== "solar" && calendarType !== "lunar") {
    return { status: "error", message: "양력/음력을 골라줘." };
  }

  const { supabase } = await requireUser();
  const { error } = await supabase.from("birth_info").insert({
    birth_date: birthDate,
    birth_time: birthTimeRaw || null,
    calendar_type: calendarType,
  });

  if (error) {
    return { status: "error", message: "저장하지 못했어. 다시 시도해 줘." };
  }

  redirect("/counselor/saju");
}

export type ReadState = { status: "idle" | "error"; message?: string };

export async function readSaju(
  _prevState: ReadState,
  formData: FormData,
): Promise<ReadState> {
  const situation = String(formData.get("situation") ?? "").trim();

  const { supabase, breakup } = await requireBreakup();
  const today = todayKST();

  const { data: existing } = await supabase
    .from("saju_reads")
    .select("id")
    .eq("read_date", today)
    .maybeSingle();

  if (existing) {
    return { status: "error", message: "달은 하루에 한 번만 대답해 줘. 내일 다시 와." };
  }

  const { data: birthInfo } = await supabase
    .from("birth_info")
    .select("birth_date, birth_time, calendar_type")
    .maybeSingle();

  if (!birthInfo) {
    return { status: "error", message: "생년월일을 먼저 등록해 줘." };
  }

  const dDay = daysSince(breakup.breakup_date);
  const palja = calculateSaju({
    birthDate: birthInfo.birth_date,
    birthTime: birthInfo.birth_time,
    calendarType: birthInfo.calendar_type,
  });

  let interpretation: string;
  try {
    interpretation = await interpretSaju({ palja, situation, dDay });
  } catch {
    return { status: "error", message: "달이 지금 대답을 못 해. 잠시 후 다시 시도해 줘." };
  }

  // read_date를 명시해서 DB 기본값(current_date, UTC)이 쓰이지 않게 한다.
  const { error } = await supabase.from("saju_reads").insert({
    read_date: today,
    year_pillar: palja.year,
    month_pillar: palja.month,
    day_pillar: palja.day,
    time_pillar: palja.time,
    situation: situation || null,
    d_day: dDay,
    interpretation,
  });

  if (error) {
    return { status: "error", message: "저장하지 못했어. 다시 시도해 줘." };
  }

  redirect("/counselor/saju");
}
