// Hand-written to match supabase/migrations/0001_init.sql.
// Once a live Supabase project exists, prefer regenerating this with:
//   npx supabase gen types typescript --project-id <id> > src/lib/supabase/types.ts
// and re-adding the column-grant comments below by hand, since the CLI
// doesn't know about column-level GRANTs.

export type BoardSlug =
  | "grief_fresh"
  | "contact_urge"
  | "travel_consider"
  | "recovery_progress"
  | "almost_there"
  | "untold_story"
  | "silent_diary";

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          created_at: string;
        };
        Insert: Record<string, never>; // created only by the handle_new_user trigger
        Update: Record<string, never>;
        Relationships: [];
      };
      breakups: {
        Row: {
          id: string;
          user_id: string;
          breakup_date: string;
          expected_recovery_days: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          breakup_date: string;
          expected_recovery_days?: number | null;
        };
        Update: {
          breakup_date?: string;
          expected_recovery_days?: number | null;
        };
        Relationships: [];
      };
      posts: {
        // user_id is intentionally absent: not granted by SELECT, see migration
        Row: {
          id: string;
          board: BoardSlug;
          title: string | null;
          content: string;
          d_day: number;
          created_at: string;
          is_blinded: boolean;
        };
        Insert: {
          board: BoardSlug;
          title?: string | null;
          content: string;
        };
        Update: {
          title?: string | null;
          content?: string;
        };
        Relationships: [];
      };
      comments: {
        // user_id intentionally absent, see migration
        Row: {
          id: string;
          post_id: string;
          anon_name: string;
          content: string;
          created_at: string;
          is_blinded: boolean;
        };
        Insert: {
          post_id: string;
          content: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      reactions: {
        // no SELECT grant at all — use the reaction_count/has_reacted RPCs
        Row: Record<string, never>;
        Insert: {
          post_id?: string | null;
          comment_id?: string | null;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      contact_streaks: {
        Row: {
          user_id: string;
          last_contact_date: string;
          current_streak: number;
          best_streak: number;
          updated_at: string;
        };
        Insert: Record<string, never>; // use the log_contact_resist RPC
        Update: Record<string, never>;
        Relationships: [];
      };
      reports: {
        Row: {
          id: string;
          post_id: string | null;
          comment_id: string | null;
          reason: string;
          status: string;
          created_at: string;
        };
        Insert: {
          post_id?: string | null;
          comment_id?: string | null;
          reason: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      flagged_keywords: {
        Row: {
          id: string;
          keyword: string;
          category: string;
          created_at: string;
        };
        Insert: Record<string, never>;
        Update: Record<string, never>;
        Relationships: [];
      };
      birth_info: {
        Row: {
          user_id: string;
          birth_date: string;
          birth_time: string | null;
          calendar_type: "solar" | "lunar";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          birth_date: string;
          birth_time?: string | null;
          calendar_type: "solar" | "lunar";
        };
        Update: {
          birth_date?: string;
          birth_time?: string | null;
          calendar_type?: "solar" | "lunar";
        };
        Relationships: [];
      };
      saju_reads: {
        Row: {
          id: string;
          read_date: string;
          year_pillar: string;
          month_pillar: string;
          day_pillar: string;
          time_pillar: string | null;
          situation: string | null;
          d_day: number;
          interpretation: string;
          created_at: string;
        };
        Insert: {
          // KST 날짜를 명시적으로 넣는다 — DB 기본값 current_date는 UTC 기준
          read_date?: string;
          year_pillar: string;
          month_pillar: string;
          day_pillar: string;
          time_pillar?: string | null;
          situation?: string | null;
          d_day: number;
          interpretation: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      chat_messages: {
        Row: {
          id: string;
          role: "user" | "assistant";
          content: string;
          created_at: string;
        };
        Insert: {
          role: "user" | "assistant";
          content: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      tarot_draws: {
        Row: {
          id: string;
          draw_date: string;
          card_id: string;
          card_name: string;
          orientation: "upright" | "reversed";
          category: string;
          situation: string | null;
          d_day: number;
          interpretation: string;
          created_at: string;
        };
        Insert: {
          // KST 날짜를 명시적으로 넣는다 — DB 기본값 current_date는 UTC 기준
          draw_date?: string;
          card_id: string;
          card_name: string;
          orientation: "upright" | "reversed";
          category: string;
          situation?: string | null;
          d_day: number;
          interpretation: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      reaction_count: {
        Args: { target_post?: string | null; target_comment?: string | null };
        Returns: number;
      };
      has_reacted: {
        Args: { target_post?: string | null; target_comment?: string | null };
        Returns: boolean;
      };
      log_contact_resist: {
        Args: Record<string, never>;
        Returns: {
          user_id: string;
          last_contact_date: string;
          current_streak: number;
          best_streak: number;
          updated_at: string;
        };
      };
      today_resist_count: {
        Args: Record<string, never>;
        Returns: number;
      };
    };
  };
};
