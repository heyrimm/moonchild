import Link from "next/link";
import { requireBreakup } from "@/lib/auth";
import { daysSince } from "@/lib/moon";
import { copy } from "@/lib/copy";
import { TopBar } from "@/components/TopBar";
import { ChatInput } from "./ChatInput";

export default async function ChatPage() {
  const { supabase, breakup } = await requireBreakup();
  const dDay = daysSince(breakup.breakup_date);

  const { data: messages } = await supabase
    .from("chat_messages")
    .select("id, role, content, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  const chronologicalMessages = messages?.reverse();

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar dDay={dDay} />

      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-6 py-6">
        <Link href="/" className="text-xs text-moon-grey hover:text-text-soft">
          ← 처음으로
        </Link>

        <p className="mt-3 mb-4 text-xs text-moon-grey">
          {copy.safety.hotlineFixed}
        </p>

        <div className="flex flex-1 flex-col gap-3 overflow-y-auto rounded-xl bg-paper-dim/30 p-4">
          {!chronologicalMessages?.length && (
            <p className="py-10 text-center text-sm text-moon-grey">
              {copy.chat.empty}
            </p>
          )}
          {chronologicalMessages?.map((m) => (
            <div
              key={m.id}
              className={
                m.role === "user"
                  ? "ml-auto max-w-[80%] rounded-lg bg-lamplight/90 px-4 py-2.5 text-sm text-ink-night"
                  : "mr-auto max-w-[80%] rounded-lg bg-paper-dim px-4 py-2.5 text-sm text-text-soft"
              }
            >
              <p className="whitespace-pre-wrap">{m.content}</p>
            </div>
          ))}
        </div>

        <div className="sticky bottom-0 bg-paper-dim/60 pt-2 pb-2 backdrop-blur-sm">
          <ChatInput />
        </div>
      </div>
    </div>
  );
}
