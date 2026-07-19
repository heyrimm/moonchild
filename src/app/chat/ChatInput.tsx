"use client";

import { useActionState, useRef, useEffect } from "react";
import { copy } from "@/lib/copy";
import { sendMessage, type ChatState } from "./actions";

const initialState: ChatState = { status: "idle" };

export function ChatInput() {
  const [state, formAction, pending] = useActionState(
    sendMessage,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!pending && state.status === "idle") {
      formRef.current?.reset();
      textareaRef.current?.focus();
    }
  }, [pending, state]);

  return (
    <div className="flex flex-col gap-2">
      {state.status === "error" && state.message && (
        <p className="text-sm text-ember">{state.message}</p>
      )}
      <form ref={formRef} action={formAction} className="flex gap-2">
        <textarea
          ref={textareaRef}
          name="content"
          required
          rows={1}
          placeholder={copy.chat.placeholder}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              formRef.current?.requestSubmit();
            }
          }}
          className="flex-1 resize-none rounded-lg border border-moon-grey/30 bg-paper-dim px-4 py-3 text-sm text-text-soft placeholder:text-moon-grey focus:border-lamplight focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          className="shrink-0 rounded-lg bg-lamplight px-4 py-3 text-sm font-medium text-ink-night disabled:opacity-60"
        >
          {pending ? "…" : copy.chat.send}
        </button>
      </form>
    </div>
  );
}
