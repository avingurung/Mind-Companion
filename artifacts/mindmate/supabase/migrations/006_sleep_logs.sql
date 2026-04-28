-- ============================================================
-- Migration 006: sleep_logs + sleep_goal_hours on profiles
-- Run this in the Supabase SQL Editor before wiring the screen.
-- ============================================================


-- ── 1. sleep_goal_hours on profiles ─────────────────────────
-- Per-user sleep goal. Stored on profiles so it survives across
-- devices and doesn't need its own table.

ALTER TABLE public.profiles

  ADD COLUMN IF NOT EXISTS sleep_goal_hours smallint NOT NULL DEFAULT 7
  CHECK (sleep_goal_hours BETWEEN 4 AND 12);


-- ── 2. sleep_logs ────────────────────────────────────────────

CREATE TABLE public.sleep_logs (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  log_date       date        NOT NULL DEFAULT CURRENT_DATE,
  duration_hours numeric(3,1) NOT NULL CHECK (duration_hours > 0 AND duration_hours <= 24),
  bedtime        time        NOT NULL,
  wake_up_time   time        NOT NULL,
  quality        smallint    NOT NULL CHECK (quality BETWEEN 1 AND 5),
  goal_hours     smallint    NOT NULL,   -- snapshot of user's goal at log time
  met_goal       boolean     NOT NULL,   -- denormalized: duration_hours >= goal_hours
  note           text        NOT NULL DEFAULT '',
  created_at     timestamptz NOT NULL DEFAULT now()
);

-- One log per user per night
CREATE UNIQUE INDEX sleep_logs_user_date_key
  ON public.sleep_logs (user_id, log_date);

-- Fast queries for history (newest first) and best-night lookups
CREATE INDEX sleep_logs_user_created_idx
  ON public.sleep_logs (user_id, created_at DESC);

CREATE INDEX sleep_logs_user_quality_idx
  ON public.sleep_logs (user_id, quality DESC);


-- ── 3. Row Level Security ─────────────────────────────────────

ALTER TABLE public.sleep_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "sleep_logs: own select"
  ON public.sleep_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "sleep_logs: own insert"
  ON public.sleep_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "sleep_logs: own update"
  ON public.sleep_logs FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "sleep_logs: own delete"
  ON public.sleep_logs FOR DELETE
  USING (auth.uid() = user_id);
