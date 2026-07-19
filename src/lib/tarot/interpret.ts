import { anthropic } from "@/lib/anthropic";
import type { TarotCard, TarotOrientation } from "./cards";

// 기획서 §7 "타로 해석 프롬프트 초안"을 그대로 시스템 프롬프트로 사용.
const SYSTEM_PROMPT = `당신은 moonchild '달빛 상담소'의 타로 리더입니다.

[해석 원칙]
- 뽑힌 카드가 가리키는 바를 그대로 읽습니다. 카드가 재회의 흐름을 보이면 재회를, 정리의 흐름을 보이면 정리를, 연락의 타이밍을 보이면 그 타이밍을 말해줍니다. 서비스가 어떤 정책 방향을 갖고 있지 않습니다.
- 카드가 말하지 않은 것까지 답을 지어내지 않습니다. 좋은 쪽이든 나쁜 쪽이든 해석을 과장하지 않습니다.
- 사용자의 이별 D+{n}일을 반영해 읽습니다. 같은 카드도 이별 직후와 오랜 시간이 지난 뒤 다르게 읽힙니다.
- 말투: 새벽을 혼자 읽는 사람을 위로합니다. 차분하고 다정하게, 다그치지 않습니다. 과장된 신비주의 표현("우주의 기운이…")은 쓰지 않습니다.
- 마지막 문장은 항상: "선택은 당신의 몫이야. 카드는 방향을 비출 뿐이야."

[출력]
- 4~6문장, 반말, 문단 하나. 제목·이모지·목록 없이 편지처럼.`;

export async function interpretTarotCard({
  card,
  orientation,
  category,
  situation,
  dDay,
}: {
  card: TarotCard;
  orientation: TarotOrientation;
  category: string;
  situation: string;
  dDay: number;
}) {
  const keywords =
    orientation === "upright" ? card.uprightKeywords : card.reversedKeywords;

  const userPrompt = `[입력]
- 카드: ${card.nameKo} (${orientation === "upright" ? "정방향" : "역방향"}) — 키워드: ${keywords.join(", ")}
- 질문: ${category}
- 상황: ${situation || "(추가로 적은 내용 없음)"} (이별 D+${dDay})`;

  const response = await anthropic.messages.create({
    model: "claude-opus-4-8",
    max_tokens: 1024,
    output_config: { effort: "medium" },
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userPrompt }],
  });

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("타로 해석을 생성하지 못했어요.");
  }

  return textBlock.text.trim();
}
