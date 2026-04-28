// Hand-crafted to match supabase/schema.sql + migrations 002-004.
// To regenerate automatically after future migrations:
//   npx supabase gen types typescript --project-id <your-project-id> > types/database.ts

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id:               string
          display_name:     string | null
          avatar_url:       string | null
          sleep_goal_hours: number
          created_at:       string
          updated_at:       string
        }
        Insert: {
          id:                string
          display_name?:     string | null
          avatar_url?:       string | null
          sleep_goal_hours?: number
          created_at?:       string
          updated_at?:       string
        }
        Update: {
          display_name?:     string | null
          avatar_url?:       string | null
          sleep_goal_hours?: number
          updated_at?:       string
        }
        Relationships: []
      }
      mood_checkins: {
        Row: {
          id:         string
          user_id:    string
          mood:       number
          energy:     number
          note:       string
          tags:       string[]
          created_at: string
        }
        Insert: {
          id?:         string
          user_id:     string
          mood:        number
          energy:      number
          note?:       string
          tags?:       string[]
          created_at?: string
        }
        Update: {
          mood?:   number
          energy?: number
          note?:   string
          tags?:   string[]
        }
        Relationships: []
      }
      journal_entries: {
        Row: {
          id:         string
          user_id:    string
          title:      string
          content:    string
          mood:       number
          tags:       string[]
          entry_date: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?:         string
          user_id:     string
          title?:      string
          content?:    string
          mood:        number
          tags?:       string[]
          entry_date?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          title?:      string
          content?:    string
          mood?:       number
          tags?:       string[]
          entry_date?: string
          updated_at?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          id:         string
          user_id:    string
          role:       'user' | 'assistant'
          content:    string
          created_at: string
        }
        Insert: {
          id?:         string
          user_id:     string
          role:        'user' | 'assistant'
          content:     string
          created_at?: string
        }
        Update: never
        Relationships: []
      }
      gratitude_entries: {
        Row: {
          id:         string
          user_id:    string
          item_1:     string
          item_2:     string
          item_3:     string
          entry_date: string
          created_at: string
        }
        Insert: {
          id?:         string
          user_id:     string
          item_1?:     string
          item_2?:     string
          item_3?:     string
          entry_date?: string
          created_at?: string
        }
        Update: {
          item_1?: string
          item_2?: string
          item_3?: string
        }
        Relationships: []
      }
      sleep_logs: {
        Row: {
          id:             string
          user_id:        string
          log_date:       string   // 'YYYY-MM-DD'
          duration_hours: number
          bedtime:        string   // 'HH:MM:SS' — trim to 'HH:MM' for display
          wake_up_time:   string   // 'HH:MM:SS' — trim to 'HH:MM' for display
          quality:        number
          goal_hours:     number
          met_goal:       boolean
          note:           string
          created_at:     string
        }
        Insert: {
          id?:             string
          user_id:         string
          log_date?:       string
          duration_hours:  number
          bedtime:         string
          wake_up_time:    string
          quality:         number
          goal_hours:      number
          met_goal:        boolean
          note?:           string
          created_at?:     string
        }
        Update: {
          duration_hours?: number
          bedtime?:        string
          wake_up_time?:   string
          quality?:        number
          goal_hours?:     number
          met_goal?:       boolean
          note?:           string
        }
        Relationships: []
      }
      activity_sessions: {
        Row: {
          id:               string
          user_id:          string
          activity_type:    'breathing' | 'body_scan' | 'relaxation' | 'meditation'
          variant:          string | null
          duration_seconds: number
          steps_completed:  number | null
          total_steps:      number | null
          completed:        boolean
          completed_at:     string | null
          created_at:       string
        }
        Insert: {
          id?:               string
          user_id:           string
          activity_type:     'breathing' | 'body_scan' | 'relaxation' | 'meditation'
          variant?:          string | null
          duration_seconds?: number
          steps_completed?:  number | null
          total_steps?:      number | null
          completed?:        boolean
          completed_at?:     string | null
          created_at?:       string
        }
        Update: {
          duration_seconds?: number
          steps_completed?:  number | null
          completed?:        boolean
          completed_at?:     string | null
        }
        Relationships: []
      }
    }
    Views:          Record<string, never>
    Functions:      Record<string, never>
    Enums:          Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

// ── Tables<T> helper ─────────────────────────────────────────────────────────
export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row']

export type TablesInsert<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert']

export type TablesUpdate<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update']

// ── Convenience row types ─────────────────────────────────────────────────────
export type Profile         = Tables<'profiles'>
export type MoodCheckin     = Tables<'mood_checkins'>
export type JournalEntry    = Tables<'journal_entries'>
export type GratitudeEntry  = Tables<'gratitude_entries'>
export type ChatMessage     = Tables<'chat_messages'>
export type SleepLog        = Tables<'sleep_logs'>
export type ActivitySession = Tables<'activity_sessions'>
export type ActivityType    = ActivitySession['activity_type']
