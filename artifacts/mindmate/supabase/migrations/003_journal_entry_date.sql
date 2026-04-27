-- Add entry_date column
ALTER TABLE public.journal_entries
  ADD COLUMN entry_date date NOT NULL DEFAULT CURRENT_DATE;

-- Backfill existing rows from created_at
UPDATE public.journal_entries
  SET entry_date = (created_at AT TIME ZONE 'UTC')::date;

-- Add unique constraint so one entry per user per day
CREATE UNIQUE INDEX journal_entries_user_date_idx
  ON public.journal_entries (user_id, entry_date);
