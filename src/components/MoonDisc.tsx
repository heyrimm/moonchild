import { formatDDay, moonPhaseForDDay } from "@/lib/moon";

// 실사 달 위상 사진(NASA) 그대로 노출한다 — 사진에 다크서클을 겹쳐 위상을
// 흉내 내지 않는다. D+n 구간에 맞는 사진 한 장을 고를 뿐이다.
export function MoonDisc({
  dDay,
  size = 64,
}: {
  dDay: number;
  size?: number;
}) {
  const phase = moonPhaseForDDay(dDay);
  const alt = `${formatDDay(dDay)}, ${phase.label}`;

  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-full"
      style={{ width: size, height: size }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={phase.image}
        alt={alt}
        className="absolute inset-0 h-full w-full object-cover"
        style={{ transform: "scale(1.18)" }}
      />
    </div>
  );
}
