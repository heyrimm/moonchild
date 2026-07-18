import Anthropic from "@anthropic-ai/sdk";

// Server-only — ANTHROPIC_API_KEY has no NEXT_PUBLIC_ prefix, so it never
// reaches the browser bundle. Only import this file from server actions /
// route handlers.
export const anthropic = new Anthropic();
