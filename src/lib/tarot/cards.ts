// 기획서 §7: 78장 타로 덱 데이터. 외부 API 불필요 — 카드명·방향·키워드만
// 갖고 있으면 되고, 실제 해석은 Claude API가 상황(D+n 포함)에 맞춰 생성한다.
// 여기 있는 키워드는 정답 문장이 아니라 해석의 "씨앗"이다.

export type TarotCard = {
  id: string;
  nameKo: string;
  uprightKeywords: string[];
  reversedKeywords: string[];
};

const MAJOR_ARCANA: TarotCard[] = [
  { id: "major-0", nameKo: "바보", uprightKeywords: ["새로운 시작", "순수한 선택", "가벼운 발걸음"], reversedKeywords: ["무모함", "방향 없음", "준비 부족"] },
  { id: "major-1", nameKo: "마법사", uprightKeywords: ["의지", "실행력", "가능성을 현실로"], reversedKeywords: ["능력 낭비", "속임수", "방향 상실"] },
  { id: "major-2", nameKo: "여사제", uprightKeywords: ["직관", "내면의 앎", "침묵 속 진실"], reversedKeywords: ["억눌린 직관", "비밀", "혼란"] },
  { id: "major-3", nameKo: "여황제", uprightKeywords: ["풍요", "돌봄", "감정의 성장"], reversedKeywords: ["정체", "과잉 의존", "자기 방임"] },
  { id: "major-4", nameKo: "황제", uprightKeywords: ["안정", "구조", "스스로 세운 질서"], reversedKeywords: ["경직", "통제욕", "불안정한 기반"] },
  { id: "major-5", nameKo: "교황", uprightKeywords: ["전통적인 답", "조언", "관습 안의 해답"], reversedKeywords: ["관습 거부", "독자적인 길", "규범 밖"] },
  { id: "major-6", nameKo: "연인", uprightKeywords: ["선택", "연결", "가치관의 합치"], reversedKeywords: ["갈등", "어긋난 선택", "불균형"] },
  { id: "major-7", nameKo: "전차", uprightKeywords: ["전진", "의지로 나아감", "방향 확립"], reversedKeywords: ["통제 상실", "방향 없는 질주", "정체"] },
  { id: "major-8", nameKo: "힘", uprightKeywords: ["부드러운 용기", "인내", "내면의 힘"], reversedKeywords: ["자기 의심", "소진", "억눌린 감정"] },
  { id: "major-9", nameKo: "은둔자", uprightKeywords: ["홀로 있음", "성찰", "내면의 빛"], reversedKeywords: ["고립", "회피", "단절"] },
  { id: "major-10", nameKo: "운명의 수레바퀴", uprightKeywords: ["전환점", "흐름의 변화", "때가 옴"], reversedKeywords: ["정체된 순환", "저항", "반복"] },
  { id: "major-11", nameKo: "정의", uprightKeywords: ["균형", "인과", "있는 그대로의 결과"], reversedKeywords: ["불균형", "회피된 책임", "왜곡된 판단"] },
  { id: "major-12", nameKo: "매달린 사람", uprightKeywords: ["멈춤", "다른 시각", "기다림의 의미"], reversedKeywords: ["무의미한 지연", "반복된 희생", "저항"] },
  { id: "major-13", nameKo: "죽음", uprightKeywords: ["끝과 시작", "완전한 종결", "변형"], reversedKeywords: ["끝을 미룸", "정체된 애도", "받아들이지 못함"] },
  { id: "major-14", nameKo: "절제", uprightKeywords: ["조화", "서서히 섞임", "균형 잡힌 회복"], reversedKeywords: ["과잉", "불균형", "조급함"] },
  { id: "major-15", nameKo: "악마", uprightKeywords: ["집착", "속박", "벗어나지 못하는 패턴"], reversedKeywords: ["속박을 알아챔", "풀려나는 중", "자각"] },
  { id: "major-16", nameKo: "탑", uprightKeywords: ["급격한 붕괴", "드러난 진실", "충격"], reversedKeywords: ["지연된 붕괴", "피할 수 없는 변화의 예고", "억눌린 긴장"] },
  { id: "major-17", nameKo: "별", uprightKeywords: ["희망", "회복", "조용한 치유"], reversedKeywords: ["희망을 잃음", "소진", "신뢰 상실"] },
  { id: "major-18", nameKo: "달", uprightKeywords: ["불안", "모호함", "무의식의 신호"], reversedKeywords: ["안개가 걷힘", "혼란의 해소", "두려움의 정체를 봄"] },
  { id: "major-19", nameKo: "태양", uprightKeywords: ["명료함", "회복된 활력", "있는 그대로의 기쁨"], reversedKeywords: ["지연된 기쁨", "과장된 낙관", "흐린 명료함"] },
  { id: "major-20", nameKo: "심판", uprightKeywords: ["자각", "부름에 응답", "지난 시간의 정리"], reversedKeywords: ["자기 비판", "부름을 외면", "미해결"] },
  { id: "major-21", nameKo: "세계", uprightKeywords: ["완성", "한 주기의 마무리", "다음으로"], reversedKeywords: ["미완성", "마무리 짓지 못함", "지연된 완결"] },
];

const SUITS = [
  { key: "wands", nameKo: "완드", up: ["의지", "행동", "타오르는 에너지"], rev: ["소진", "방향 잃은 힘", "조급함"] },
  { key: "cups", nameKo: "컵", up: ["감정", "관계", "마음의 흐름"], rev: ["감정 과잉", "닫힌 마음", "정서적 소진"] },
  { key: "swords", nameKo: "소드", up: ["생각", "말", "명료함"], rev: ["갈등", "날 선 말", "불안한 생각"] },
  { key: "pentacles", nameKo: "펜타클", up: ["현실", "몸", "일상의 기반"], rev: ["정체된 현실", "몸의 피로", "흔들리는 기반"] },
] as const;

const RANKS = [
  { nameKo: "에이스", up: "시작", rev: "머뭇거리는 시작" },
  { nameKo: "2", up: "선택과 균형", rev: "미룬 선택" },
  { nameKo: "3", up: "확장과 연결", rev: "흩어짐" },
  { nameKo: "4", up: "안정과 휴식", rev: "정체" },
  { nameKo: "5", up: "갈등과 상실", rev: "곱씹는 상실" },
  { nameKo: "6", up: "조화와 나눔", rev: "지난 것에 머묾" },
  { nameKo: "7", up: "성찰과 인내", rev: "확신 없는 기다림" },
  { nameKo: "8", up: "움직임과 속도", rev: "제자리걸음" },
  { nameKo: "9", up: "완성 직전, 홀로", rev: "지친 고립" },
  { nameKo: "10", up: "완결과 다음", rev: "끝맺지 못함" },
  { nameKo: "시종", up: "서투른 시작", rev: "준비 안 된 시도" },
  { nameKo: "기사", up: "돌진하는 행동", rev: "방향 없는 돌진" },
  { nameKo: "여왕", up: "품어낸 성숙", rev: "지친 돌봄" },
  { nameKo: "왕", up: "체화된 숙련", rev: "경직된 주도" },
] as const;

const MINOR_ARCANA: TarotCard[] = SUITS.flatMap((suit) =>
  RANKS.map((rank, i) => ({
    id: `${suit.key}-${i + 1}`,
    nameKo: `${suit.nameKo} ${rank.nameKo}`,
    uprightKeywords: [rank.up, ...suit.up],
    reversedKeywords: [rank.rev, ...suit.rev],
  })),
);

export const TAROT_DECK: TarotCard[] = [...MAJOR_ARCANA, ...MINOR_ARCANA];

export type TarotOrientation = "upright" | "reversed";

export function drawRandomCard(): { card: TarotCard; orientation: TarotOrientation } {
  const card = TAROT_DECK[Math.floor(Math.random() * TAROT_DECK.length)];
  const orientation: TarotOrientation = Math.random() < 0.5 ? "upright" : "reversed";
  return { card, orientation };
}

export const TAROT_CATEGORIES = [
  { key: "their_heart", label: "그 사람의 마음" },
  { key: "letting_go", label: "정리의 흐름" },
  { key: "contact_timing", label: "연락 타이밍" },
  { key: "today", label: "오늘의 나" },
] as const;

export type TarotCategoryKey = (typeof TAROT_CATEGORIES)[number]["key"];
