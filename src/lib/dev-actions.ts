"use server";

import { redirect } from "next/navigation";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

// 개발 전용 — 프로덕션에서 호출되면 즉시 거부한다. UI 노출(IS_DEV)과 별개의
// 2차 게이트: 서버 액션은 클라이언트가 직접 호출할 수 있으므로 여기서도 막는다.
function assertDev() {
  if (process.env.NODE_ENV !== "development") {
    throw new Error("dev-only action");
  }
}

// dev 로그인용 고정 테스트 계정. env로 덮어쓸 수 있지만 기본값이 있어서
// 아무것도 설정 안 해도 된다(service_role 키만 있으면 자동 생성됨).
const DEV_EMAIL = process.env.DEV_LOGIN_EMAIL ?? "dev@moonchild.test";
const DEV_PASSWORD = process.env.DEV_LOGIN_PASSWORD ?? "moonchild-dev";

// 이메일·수동 유저 생성 없이 테스트 계정으로 바로 로그인.
// 계정이 없으면 service_role 키로 자동 생성(이메일 인증 건너뜀)한 뒤 로그인한다.
// 실패는 던지지 않고(빨간 오버레이 방지) 로그인 화면 안내로 돌려보낸다.
export async function devLogin() {
  assertDev();
  const supabase = await createClient();

  // 1) 이미 있는 계정이면 바로 로그인.
  let { error } = await supabase.auth.signInWithPassword({
    email: DEV_EMAIL,
    password: DEV_PASSWORD,
  });

  // 2) 없으면 service_role로 자동 생성 후 재시도.
  if (error) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !serviceKey) {
      redirect("/login?dev=setup");
    }

    const admin = createAdminClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { error: createError } = await admin.auth.admin.createUser({
      email: DEV_EMAIL,
      password: DEV_PASSWORD,
      email_confirm: true,
    });
    if (createError) {
      redirect("/login?dev=failed");
    }

    ({ error } = await supabase.auth.signInWithPassword({
      email: DEV_EMAIL,
      password: DEV_PASSWORD,
    }));
    if (error) {
      redirect("/login?dev=failed");
    }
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
