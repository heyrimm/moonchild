"use server";

import { redirect } from "next/navigation";
import { requireBreakup } from "@/lib/auth";
import { daysSince } from "@/lib/moon";
import { todayKST } from "@/lib/date";
import { drawRandomCard, type TarotCategoryKey } from "@/lib/tarot/cards";
import { interpretTarotCard } from "@/lib/tarot/interpret";

export type DrawState = { status: "idle" | "error"; message?: string };

export async function drawCard(
  _prevState: DrawState,
  formData: FormData,
): Promise<DrawState> {
  const category = String(formData.get("category") ?? "") as TarotCategoryKey;
  const situation = String(formData.get("situation") ?? "").trim();

  if (!category) {
    return { status: "error", message: "질문을 골라줘." };
  }

  const { supabase, breakup } = await requireBreakup();
  const today = todayKST();

  const { data: existing } = await supabase
    .from("tarot_draws")
    .select("id")
    .eq("draw_date", today)
    .maybeSingle();

  if (existing) {
    return { status: "error", message: "달은 하루에 한 번만 대답해 줘. 내일 다시 와." };
  }

  const dDay = daysSince(breakup.breakup_date);
  const { card, orientation } = drawRandomCard();

  let interpretation: string;
  try {
    interpretation = await interpretTarotCard({
      card,
      orientation,
      category,
      situation,
      dDay,
    });
  } catch {
    return { status: "error", message: "달이 지금 대답을 못 해. 잠시 후 다시 시도해 줘." };
  }

  // draw_date를 명시해서 DB 기본값(current_date, UTC)이 쓰이지 않게 한다.
  const { error } = await supabase.from("tarot_draws").insert({
    draw_date: today,
    card_id: card.id,
    card_name: card.nameKo,
    orientation,
    category,
    situation: situation || null,
    d_day: dDay,
    interpretation,
  });

  if (error) {
    return { status: "error", message: "저장하지 못했어. 다시 시도해 줘." };
  }

  redirect("/counselor");
}
