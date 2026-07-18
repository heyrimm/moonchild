import type { BoardSlug } from "@/lib/supabase/types";
import { copy } from "@/lib/copy";

export type BoardMeta = {
  slug: BoardSlug;
  name: string;
  audience: string;
  rule: string;
  commentsEnabled: boolean;
  // 회복 단계에 맞는 실사 달 사진 — 목록에서 방의 위치를 한눈에 보여준다.
  moonImage: string;
};

// Mirrors 기획서 §2. Order matters — this is the display order on the board list.
export const BOARDS: BoardMeta[] = [
  {
    slug: "grief_fresh",
    name: "갓 이별",
    audience: "지금 제일 아픈 사람들 (D+30 이내)",
    rule: copy.boardIntro.grief_fresh,
    commentsEnabled: true,
    moonImage: "/moon/new.webp",
  },
  {
    slug: "contact_urge",
    name: "연락 참는 중",
    audience: "연락하고 싶은 충동과 씨름 중",
    rule: copy.boardIntro.contact_urge,
    commentsEnabled: true,
    moonImage: "/moon/waxing-crescent.webp",
  },
  {
    slug: "travel_consider",
    name: "여행 갈까, 말까",
    audience: "여행을 진지하게 고려 중",
    rule: copy.boardIntro.travel_consider,
    commentsEnabled: true,
    moonImage: "/moon/first-quarter.webp",
  },
  {
    slug: "recovery_progress",
    name: "나아가는 중",
    audience: "앞으로 나아가는 방향으로 결심함",
    rule: copy.boardIntro.recovery_progress,
    commentsEnabled: true,
    moonImage: "/moon/waxing-gibbous.webp",
  },
  {
    slug: "almost_there",
    name: "거의 다 왔다",
    audience: "회복기, 다시 오는 사람들에게",
    rule: copy.boardIntro.almost_there,
    commentsEnabled: true,
    moonImage: "/moon/full.webp",
  },
  {
    slug: "untold_story",
    name: "말 못 한 이야기",
    audience: "특수 케이스 전용 (상대가 알려진 사람, 파트너 있는 중 등)",
    rule: copy.boardIntro.untold_story,
    commentsEnabled: true,
    moonImage: "/moon/new.webp",
  },
  {
    slug: "silent_diary",
    name: "무응답 일기장",
    audience: "댓글 없이 쓰기만 하고 싶은 사람",
    rule: copy.boardIntro.silent_diary,
    commentsEnabled: false,
    moonImage: "/moon/new.webp",
  },
];

export const BOARD_MAP: Record<BoardSlug, BoardMeta> = Object.fromEntries(
  BOARDS.map((b) => [b.slug, b]),
) as Record<BoardSlug, BoardMeta>;
