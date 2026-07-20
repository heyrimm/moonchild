"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { status: "idle" | "error" | "sent"; message?: string };

async function siteOrigin() {
  return (
    (await headers()).get("origin") ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    "http://localhost:3000"
  );
}

// 카카오 OAuth. 서버에서 signInWithOAuth를 부르면 리다이렉트하지 않고
// authorize URL만 돌려주므로, 그 URL로 직접 보낸다. 콜백은 매직링크와 같은
// /auth/callback(exchangeCodeForSession)이 처리한다. 카카오가 주는 닉네임·
// 프로필은 저장하지 않는다 — user id만 쓴다(글 단위 익명 유지).
export async function signInWithKakao() {
  const supabase = await createClient();
  const origin = await siteOrigin();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "kakao",
    options: { redirectTo: `${origin}/auth/callback` },
  });

  if (error || !data.url) {
    redirect("/login?error=kakao");
  }

  redirect(data.url);
}

export async function signInWithMagicLink(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();

  if (!email || !email.includes("@")) {
    return { status: "error", message: "이메일 주소를 확인해 줘." };
  }

  const supabase = await createClient();
  const origin = await siteOrigin();

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });

  if (error) {
    return {
      status: "error",
      message: "로그인 링크를 보내지 못했어. 잠시 후 다시 시도해 줘.",
    };
  }

  return { status: "sent" };
}
