// 고정 시드 의사난수 — 서버/클라이언트가 항상 같은 별자리를 렌더링하도록
// (Math.random을 렌더 타임에 쓰면 하이드레이션이 어긋난다).
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Star = { x: number; y: number; size: number; warm: boolean; opacity: number };

const STAR_COUNT = 90;

function generateStars(seed: number, count: number): Star[] {
  const rand = mulberry32(seed);
  return Array.from({ length: count }, () => ({
    x: rand() * 100,
    y: rand() * 100,
    size: 1 + rand() * 1.6,
    warm: rand() < 0.25,
    opacity: 0.35 + rand() * 0.55,
  }));
}

const STARS = generateStars(20260718, STAR_COUNT);

export function Starfield() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {STARS.map((star, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: star.size,
            height: star.size,
            opacity: star.opacity,
            backgroundColor: star.warm ? "var(--lamplight)" : "var(--text-soft)",
          }}
        />
      ))}
    </div>
  );
}
