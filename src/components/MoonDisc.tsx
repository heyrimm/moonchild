import { formatDDay, moonFraction, moonPhaseForDDay } from "@/lib/moon";

// 실사 보름달 사진(NASA) 한 장 위에 SVG 마스크로 명암 경계(terminator)를
// 연속으로 그린다 — 회복 비율(0=삭 … 1=보름)에 따라 매일 조금씩 차오른다.
// 외부 달 API를 쓰지 않는 이유: 그런 API는 "오늘 밤 실제 하늘의 달"을 주는데,
// 여기서 필요한 건 사용자 회복 궤적에 매핑된 은유적 위상이라 다른 값이다.

// 차오르는 달(오른쪽부터 밝아짐)의 "밝은 영역" SVG path. viewBox 0~100.
// t = cos(π·f): f=0(삭)→1, f=0.5(반달)→0, f=1(보름)→-1.
// 오른쪽 반원(항상 밝은 가장자리) + terminator 반타원(rx=|t|·R)로 경계를 만든다.
function litRegionPath(fraction: number): string {
  const R = 50;
  const cx = 50;
  const cy = 50;
  const t = Math.cos(Math.PI * fraction);
  const rx = Math.abs(t) * R;
  // t>0(초승쪽): terminator가 오른쪽으로 볼록 → 얇은 초승. t<0(보름쪽): 왼쪽으로.
  const sweep = t > 0 ? 0 : 1;
  return `M${cx},${cy - R} A${R},${R} 0 0 1 ${cx},${cy + R} A${rx.toFixed(2)},${R} 0 0 ${sweep} ${cx},${cy - R} Z`;
}

export function MoonDisc({
  dDay,
  size = 64,
  expectedDays,
}: {
  dDay: number;
  size?: number;
  expectedDays?: number | null;
}) {
  const fraction = moonFraction(dDay, expectedDays);
  const phase = moonPhaseForDDay(dDay, expectedDays);
  const alt = `${formatDDay(dDay)}, ${phase.label}`;

  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='${litRegionPath(fraction)}' fill='#fff'/></svg>`;
  const mask = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

  return (
    <div
      role="img"
      aria-label={alt}
      className="relative shrink-0 overflow-hidden rounded-full"
      style={{ width: size, height: size }}
    >
      {/* 그림자 쪽 — 지구조(earthshine)처럼 희미하게 남겨 원반 형태를 유지 */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/moon/full.webp"
        alt=""
        aria-hidden
        className="absolute inset-0 h-full w-full object-cover opacity-[0.10]"
        style={{ transform: "scale(1.18)" }}
      />
      {/* 밝은 쪽 — 실사 사진을 밝은 영역 path로 마스킹 */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/moon/full.webp"
        alt=""
        aria-hidden
        className="absolute inset-0 h-full w-full object-cover"
        style={{
          transform: "scale(1.18)",
          WebkitMaskImage: mask,
          maskImage: mask,
          WebkitMaskSize: "100% 100%",
          maskSize: "100% 100%",
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
        }}
      />
    </div>
  );
}
