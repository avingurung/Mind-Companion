// Hand-crafted to match supabase/schema.sql + migrations.
// After running all migrations, replace with generated types:
//   npx supabase gen types typescript --project-id <your-project-id> > types/database.ts

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          display_name: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          display_name?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          display_name?: string | null
          updated_at?: string
        }
      }
      mood_checkins: {
        Row: {
          id: string
          user_id: string
          mood: number
          energy: number
          note: string
          tags: string[]
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          mood: number
          energy: number
          note?: string
          tags?: string[]
          created_at?: string
        }
        Update: {
          mood?: number
          energy?: number
          note?: string
          tags?: string[]
        }
      }
      journal_entries: {
        Row: {
          id: string
          user_id: string
          title: string
          content: string
          mood: number
          tags: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title?: string
          content?: string
          mood: number
          tags?: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          title?: string
          content?: string
          mood?: number
          tags?: string[]
          updated_at?: string
        }
      }
      chat_messages: {
        Row: {
          id: string
          user_id: string
          role: 'user' | 'assistant'
          content: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          role: 'user' | 'assistant'
          content: string
          created_at?: string
        }
        Update: never
      }
      activity_sessions: {
        Row: {
          id: string
          user_id: string
          activity_type: 'breathing' | 'body_scan' | 'relaxation' | 'meditation'
          variant: string | null
          duration_seconds: number
          steps_completed: number | null
          total_steps: number | null
          completed: boolean
          completed_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          activity_type: 'breathing' | 'body_scan' | 'relaxation' | 'meditation'
          variant?: string | null
          duration_seconds?: number
          steps_completed?: number | null
          total_steps?: number | null
          completed?: boolean
          completed_at?: string | null
          created_at?: string
        }
        Update: {
          duration_seconds?: number
          steps_completed?: number | null
          completed?: boolean
          completed_at?: string | null
        }
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}

// Convenience row types — use these in your screens and context.
export type Profile         = Database['public']['Tables']['profiles']['Row']
export type MoodCheckin     = Database['public']['Tables']['mood_checkins']['Row']
export type JournalEntry    = Database['public']['Tables']['journal_entries']['Row']
export type ChatMessage     = Database['public']['Tables']['chat_messages']['Row']
export type ActivitySession = Database['public']['Tables']['activity_sessions']['Row']
export type ActivityType    = ActivitySession['activity_type']
