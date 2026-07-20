"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

// 개발 전용 — 프로덕션에서 호출되면 즉시 거부한다. UI 노출(IS_DEV)과 별개의
// 2차 게이트: 서버 액션은 클라이언트가 직접 호출할 수 있으므로 여기서도 막는다.
function assertDev() {
  if (process.env.NODE_ENV !== "development") {
    throw new Error("dev-only action");
  }
}

// 이메일 왕복 없이 테스트 계정으로 바로 로그인. .env.local의
// DEV_LOGIN_EMAIL / DEV_LOGIN_PASSWORD로 미리 만든 유저를 쓴다
// (서버 전용 env — NEXT_PUBLIC_ 접두어가 없어 브라우저 번들에 안 들어간다).
export async function devLogin() {
  assertDev();
  const email = process.env.DEV_LOGIN_EMAIL;
  const password = process.env.DEV_LOGIN_PASSWORD;
  // env 미설정·로그인 실패는 던지지 않고(빨간 오버레이 방지) 로그인 화면에
  // 부드러운 안내로 돌려보낸다 — dev 편의 기능이므로.
  if (!email || !password) {
    redirect("/login?dev=setup");
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    redirect("/login?dev=failed");
  }
  redirect("/");
}

// 이별·생년월일 정보를 지우고 온보딩부터 다시 — 계정을 새로 만들지 않고
// 온보딩/사주 등록 흐름을 몇 번이고 재테스트할 수 있다.
export async function devResetOnboarding() {
  assertDev();
  const { supabase, user } = await requireUser();
  await supabase.from("breakups").delete().eq("user_id", user.id);
  await supabase.from("birth_info").delete().eq("user_id", user.id);
  redirect("/onboarding");
}
