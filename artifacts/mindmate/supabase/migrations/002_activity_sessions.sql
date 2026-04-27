-- ============================================================
-- Migration 002: activity_sessions
--
-- Unified session tracking table for all guided activities:
--   breathing exercises, body scan (meditation), and
--   progressive muscle relaxation.
--
-- Run this in the Supabase SQL Editor after 001 (schema.sql).
-- ============================================================

CREATE TABLE IF NOT EXISTS public.activity_sessions (
  -- Identity
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  -- What was done
  activity_type    text        NOT NULL
                               CHECK (activity_type IN ('breathing', 'body_scan', 'relaxation', 'meditation')),
  variant          text,       -- '4-7-8' | 'box' | 'deep_calm' for breathing; NULL for others

  -- How long and how far
  duration_seconds integer     NOT NULL DEFAULT 0,
  steps_completed  integer,    -- e.g. 6 out of 10 muscle groups; NULL for breathing
  total_steps      integer,    -- total steps in this activity type; NULL for breathing

  -- Outcome
  completed        boolean     NOT NULL DEFAULT false,
  completed_at     timestamptz,        -- non-NULL only when completed = true

  -- Timestamps
  created_at       timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.activity_sessions IS
  'One row per guided-activity session (breathing exercise, body scan, progressive relaxation). '
  'completed=true means the user finished the full session; false means they exited early. '
  'steps_completed/total_steps are NULL for breathing (which has no discrete steps).';

-- ── Indexes ──────────────────────────────────────────────────

-- Recent sessions for a user (primary list query)
CREATE INDEX IF NOT EXISTS activity_sessions_user_created_idx
  ON public.activity_sessions (user_id, created_at DESC);

-- Filter by activity type within a user's history
CREATE INDEX IF NOT EXISTS activity_sessions_user_type_idx
  ON public.activity_sessions (user_id, activity_type);

-- Streak calculations (look up days with at least one completed session)
CREATE INDEX IF NOT EXISTS activity_sessions_user_completed_at_idx
  ON public.activity_sessions (user_id, completed_at);

-- ── Row Level Security ────────────────────────────────────────

ALTER TABLE public.activity_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "activity_sessions: own select"
  ON public.activity_sessions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "activity_sessions: own insert"
  ON public.activity_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "activity_sessions: own update"
  ON public.activity_sessions FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "activity_sessions: own delete"
  ON public.activity_sessions FOR DELETE
  USING (auth.uid() = user_id);
