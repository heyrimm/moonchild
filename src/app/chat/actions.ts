"use server";

import { revalidatePath } from "next/cache";
import { requireBreakup } from "@/lib/auth";
import { daysSince, formatDDay } from "@/lib/moon";
import { startOfTodayKST } from "@/lib/date";
import { CHAT_DAILY_LIMIT } from "@/lib/limits";
import { copy } from "@/lib/copy";
import { anthropic } from "@/lib/anthropic";

const SYSTEM_PROMPT_BASE = `당신은 moonchild의 '대화' 상대입니다. 이별을 겪고 있는 사람과 대화합니다.

- 조언보다 듣는 것이 먼저입니다. 사용자가 분명히 조언을 원하지 않는 한 판단하거나 해결책을 강요하지 않습니다.
- 반말로, 다그치지 않고, 친구처럼 대화합니다. 존댓말·이모지·상담사 말투 금지.
- 이 서비스는 재회든 극복이든 어느 쪽도 편들지 않습니다. 사용자가 스스로 결론에 닿도록 돕습니다.
- 매 답변마다 질문을 던질 필요는 없습니다. 그냥 들어주는 답도 괜찮습니다.
- 자살·자해 위험 신호가 보이면 대화를 끊지 말고, 자살예방상담 109(24시간, 무료)를 자연스럽게 언급합니다.
- 답변은 3~5문장, 대화체로 짧게.`;

export type ChatState = { status: "idle" | "error"; message?: string };

export async function sendMessage(
  _prevState: ChatState,
  formData: FormData,
): Promise<ChatState> {
  const content = String(formData.get("content") ?? "").trim();
  if (!content) {
    return { status: "error", message: "" };
  }

  const { supabase, breakup } = await requireBreakup();
  const dDay = daysSince(breakup.breakup_date);

  const { count: todayCount } = await supabase
    .from("chat_messages")
    .select("id", { count: "exact", head: true })
    .eq("role", "user")
    .gte("created_at", startOfTodayKST());

  if ((todayCount ?? 0) >= CHAT_DAILY_LIMIT) {
    return { status: "error", message: copy.chat.dailyLimitReached };
  }

  const { error: insertUserError } = await supabase
    .from("chat_messages")
    .insert({ role: "user", content });

  if (insertUserError) {
    return { status: "error", message: "메시지를 보내지 못했어. 다시 시도해 줘." };
  }

  const { data: history } = await supabase
    .from("chat_messages")
    .select("role, content")
    .order("created_at", { ascending: false })
    .limit(40);

  const messages = (history ?? []).reverse().map((m) => ({
    role: m.role,
    content: m.content,
  }));

  try {
    const response = await anthropic.messages.create({
      model: "claude-opus-4-8",
      max_tokens: 512,
      output_config: { effort: "medium" },
      system: `${SYSTEM_PROMPT_BASE}\n\n사용자는 지금 이별 ${formatDDay(dDay)} 상태입니다.`,
      messages,
    });

    const textBlock = response.content.find((block) => block.type === "text");
    const reply =
      textBlock && textBlock.type === "text"
        ? textBlock.text.trim()
        : "지금은 말이 잘 안 나오네. 다시 한번 말해줄래?";

    await supabase.from("chat_messages").insert({
      role: "assistant",
      content: reply,
    });
  } catch {
    await supabase.from("chat_messages").insert({
      role: "assistant",
      content: "지금은 대답하기가 어려워. 잠시 후 다시 이야기해 줄래?",
    });
  }

  revalidatePath("/chat");
  return { status: "idle" };
}
