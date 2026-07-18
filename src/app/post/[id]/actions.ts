"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";

export type CommentState = { status: "idle" | "error"; message?: string };

export async function addComment(
  postId: string,
  _prevState: CommentState,
  formData: FormData,
): Promise<CommentState> {
  const content = String(formData.get("content") ?? "").trim();
  if (!content) {
    return { status: "error", message: "내용을 입력해 주세요." };
  }

  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("comments")
    .insert({ post_id: postId, content });

  if (error) {
    return {
      status: "error",
      message: "댓글을 올리지 못했어요. 이 방은 댓글이 막혀 있을 수 있어요.",
    };
  }

  revalidatePath(`/post/${postId}`);
  return { status: "idle" };
}

export async function toggleReaction(postId: string, alreadyReacted: boolean) {
  const { supabase } = await requireUser();

  if (alreadyReacted) {
    await supabase.from("reactions").delete().eq("post_id", postId);
  } else {
    await supabase.from("reactions").insert({ post_id: postId });
  }

  revalidatePath(`/post/${postId}`);
}

export async function reportPost(postId: string, reason: string) {
  const { supabase } = await requireUser();
  await supabase.from("reports").insert({ post_id: postId, reason });
}

export async function reportComment(commentId: string, reason: string) {
  const { supabase } = await requireUser();
  await supabase.from("reports").insert({ comment_id: commentId, reason });
}
