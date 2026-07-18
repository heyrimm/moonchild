// 사주(만세력)는 한자 간지(干支)로 계산되지만, 화면·프롬프트에는 한글 독음만
// 노출한다. 천간·지지·오행 한자 → 한글 독음은 고정된 표준 대응표.

const STEM_KO: Record<string, string> = {
  "甲": "갑", "乙": "을", "丙": "병", "丁": "정", "戊": "무",
  "己": "기", "庚": "경", "辛": "신", "壬": "임", "癸": "계",
};

const BRANCH_KO: Record<string, string> = {
  "子": "자", "丑": "축", "寅": "인", "卯": "묘", "辰": "진", "巳": "사",
  "午": "오", "未": "미", "申": "신", "酉": "유", "戌": "술", "亥": "해",
};

const ELEMENT_KO: Record<string, string> = {
  "木": "목", "火": "화", "土": "토", "金": "금", "水": "수",
};

export function ganzhiToKo(ganzhi: string) {
  const [gan, zhi] = ganzhi;
  return `${STEM_KO[gan] ?? gan}${BRANCH_KO[zhi] ?? zhi}`;
}

export function wuxingCharsToKo(wuxing: string) {
  return [...wuxing].map((ch) => ELEMENT_KO[ch] ?? ch);
}
