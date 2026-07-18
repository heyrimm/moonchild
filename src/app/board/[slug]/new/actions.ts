"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { BOARD_MAP } from "@/lib/boards";
import type { BoardSlug } from "@/lib/supabase/types";

export type NewPostState = { status: "idle" | "error"; message?: string };

export async function createPost(
  board: BoardSlug,
  _prevState: NewPostState,
  formData: FormData,
): Promise<NewPostState> {
  if (!BOARD_MAP[board]) {
    return { status: "error", message: "존재하지 않는 방이에요." };
  }

  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();

  if (!content) {
    return { status: "error", message: "내용을 입력해 주세요." };
  }

  const { supabase } = await requireUser();

  const { data: post, error } = await supabase
    .from("posts")
    .insert({ board, title: title || null, content })
    .select("id")
    .single();

  if (error || !post) {
    return {
      status: "error",
      message:
        error?.message === "breakup_date_required"
          ? "이별 날짜를 먼저 등록해 주세요."
          : "글을 저장하지 못했어요. 다시 시도해 주세요.",
    };
  }

  redirect(`/post/${post.id}`);
}
