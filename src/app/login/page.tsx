import { MoonDisc } from "@/components/MoonDisc";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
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
      <LoginForm />
      <p className="text-balance text-center text-xs text-moon-grey">
        비밀번호는 없어. 이메일로 온 링크만 누르면 들어와져.
      </p>
    </main>
  );
}
