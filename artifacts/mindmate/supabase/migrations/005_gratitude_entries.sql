-- Gratitude entries are a distinct concept from journal entries:
-- 3 separate text items vs. title/content/mood/tags, and they share the same
-- one-per-day unique constraint with journal_entries — so they need their own table.

CREATE TABLE public.gratitude_entries (
  id         UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id    UUID        REFERENCES auth.users NOT NULL,
  item_1     TEXT        NOT NULL DEFAULT '',
  item_2     TEXT        NOT NULL DEFAULT '',
  item_3     TEXT        NOT NULL DEFAULT '',
  entry_date DATE        NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT gratitude_entries_user_date_key UNIQUE (user_id, entry_date)
);

ALTER TABLE public.gratitude_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own gratitude entries"
  ON public.gratitude_entries
  FOR ALL
  USING  (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
