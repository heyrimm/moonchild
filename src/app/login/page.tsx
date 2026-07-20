import { MoonDisc } from "@/components/MoonDisc";
import { IS_DEV } from "@/lib/dev";
import { devLogin } from "@/lib/dev-actions";
import { LoginForm } from "./LoginForm";
import { signInWithKakao } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; dev?: string }>;
}) {
  const sp = await searchParams;

  const errorMessage =
    sp.error === "kakao"
      ? "카카오 로그인을 시작하지 못했어. 다시 시도해 줘."
      : sp.error === "auth"
        ? "로그인에 실패했어. 다시 시도해 줘."
        : null;

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-8 px-6 py-16">
      <div className="text-center">
        <div className="mb-3 flex justify-center">
          <MoonDisc dDay={20} size={56} />
        </div>
        <h1 className="font-headline text-2xl text-text-soft">moonchild</h1>
        <p className="mt-2 text-balance text-sm text-moon-grey">
          같은 시차에 있는 사람들끼리만 통하는, 이별 전용 익명 커뮤니티.
        </p>
      </div>

      {errorMessage && (
        <p className="text-balance text-center text-sm text-ember">
          {errorMessage}
        </p>
      )}

      <div className="flex flex-col gap-4">
        <LoginForm />

        <div className="flex items-center gap-3 text-xs text-moon-grey">
          <span className="h-px flex-1 bg-moon-grey/20" />
          또는
          <span className="h-px flex-1 bg-moon-grey/20" />
        </div>

        <form action={signInWithKakao}>
          <button
            type="submit"
            className="w-full rounded-lg px-4 py-3 text-sm font-medium"
            style={{ backgroundColor: "#FEE500", color: "#191600" }}
          >
            카카오로 계속하기
          </button>
        </form>
      </div>

      <p className="text-balance text-center text-xs text-moon-grey">
        이메일은 링크만 누르면 들어와져. 어느 쪽으로 와도 이름은 안 물어봐.
      </p>

      {IS_DEV && sp.dev === "setup" && (
        <p className="text-balance text-center text-xs text-ember">
          [dev] .env.local에 SUPABASE_SERVICE_ROLE_KEY를 넣어 줘 (Supabase 설정
          &gt; API &gt; service_role). 그러면 테스트 계정이 자동 생성돼 바로 들어와져.
        </p>
      )}
      {IS_DEV && sp.dev === "failed" && (
        <p className="text-balance text-center text-xs text-ember">
          [dev] 로그인 실패 — 이메일·비번이 Supabase 유저와 맞는지 확인해 줘.
        </p>
      )}

      {IS_DEV && (
        <form action={devLogin}>
          <button
            type="submit"
            className="w-full rounded-lg border border-dashed border-moon-grey/40 px-4 py-2.5 text-xs text-moon-grey transition hover:text-text-soft"
          >
            [dev] 테스트 계정으로 바로 들어가기
          </button>
        </form>
      )}
    </main>
  );
}
