import Image from "next/image";
import { formatDDay, moonFrame, moonPhaseForDDay } from "@/lib/moon";

export function MoonDisc({
  dDay,
  size = 64,
  expectedDays,
}: {
  dDay: number;
  size?: number;
  expectedDays?: number | null;
}) {
  const frame = moonFrame(dDay, expectedDays);
  const phase = moonPhaseForDDay(dDay, expectedDays);
  const alt = `${formatDDay(dDay)}, ${phase.label}`;

  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-full"
      style={{ width: size, height: size }}
    >
      <Image
        src={`/moon/phases/${String(frame).padStart(3, "0")}.webp`}
        fill
        sizes={`${size}px`}
        alt={alt}
        preload={size >= 200}
        className="object-cover scale-[1.16]"
      />
    </div>
  );
}
