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
    <Image
      src={`/moon/phases/${String(frame).padStart(3, "0")}.webp`}
      width={size}
      height={size}
      alt={alt}
      preload={size >= 200}
      className="shrink-0 overflow-hidden rounded-full"
      style={{ width: size, height: size }}
    />
  );
}
