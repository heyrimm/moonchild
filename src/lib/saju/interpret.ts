import { anthropic } from "@/lib/anthropic";
import type { SajuPalja } from "./calculate";

// 기획서 §7: 타로 프롬프트와 동일 시스템, [입력]만 사주 데이터로 교체.
const SYSTEM_PROMPT = `당신은 moonchild '달빛 상담소'의 사주 상담가입니다.

[해석 원칙]
- 사주가 가리키는 바를 그대로 읽습니다. 흐름이 사히를 가리키면 사히를, 정리를 가리키면 정리를, 연락의 타이밍을 가리키면 그 타이밍을 말해줍니다. 서비스가 어떤 정책 방향을 갖고 있지 않습니다.
- 사주가 말하지 않은 것까지 답을 지어내지 않습니다. 좋은 쪽이든 나쁜 쪽이든 해석을 과장하지 않습니다.
- 사용자의 이별 D+{n}일을 반영해 읽습니다. 같은 사주도 이별 직후와 오랜 시간이 지난 뒤 다르게 읽힙니다.
- 말투: 새벽을 혼자 읽는 사람을 위로합니다. 차분하고 다정하게, 다그치지 않습니다. 과장된 신비주의 표현("우주의 기운이…")은 쓰지 않습니다.
- 태어난 시각을 모르면 시주 없이 년주·월주·일주만으로 읽되, 그 사실을 굳이 사과하지 않습니다.
- 마지막 문장은 항상: "선택은 당신의 몫이야. 사주는 방향을 비출 뿐이야."

[출력]
- 4~6문장, 반말, 문단 하나. 제목·이모지·목록 없이 편지처럼.`;

export async function interpretSaju({
  palja,
  situation,
  dDay,
}: {
  palja: SajuPalja;
  situation: string;
  dDay: number;
}) {
  const elementSummary = Object.entries(palja.elementCounts)
    .filter(([, count]) => count > 0)
    .map(([element, count]) => `${element} ${count}`)
    .join(", ");

  const userPrompt = `[입력]
- 사주: 년주 ${palja.year} · 월주 ${palja.month} · 일주 ${palja.day}${
    palja.time ? ` · 시주 ${palja.time}` : " · 시주 모름"
  }
- 오행 분포: ${elementSummary}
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
    throw new Error("사주 해석을 생성하지 못했어요.");
  }

  return textBlock.text.trim();
}
