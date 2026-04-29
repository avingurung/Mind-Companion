-- Migration 008: two fixes that unblock account deletion.
--
-- Fix 1: add a DELETE policy on profiles so the client-side delete-account
--   flow (settings-pages.tsx) can remove the profile row directly.
--   schema.sql omitted this because the original design used the
--   delete_my_account() RPC to cascade-delete it via auth.users.
--
-- Fix 2: gratitude_entries.user_id was created without ON DELETE CASCADE
--   (migration 005), so deleting from auth.users via the RPC would fail
--   with a FK violation. Re-declare the constraint with CASCADE.

-- Fix 1 ---------------------------------------------------------------
CREATE POLICY "profiles: own delete"
  ON public.profiles FOR DELETE
  USING (auth.uid() = id);

-- Fix 2 ---------------------------------------------------------------
ALTER TABLE public.gratitude_entries
  DROP CONSTRAINT IF EXISTS gratitude_entries_user_id_fkey;

ALTER TABLE public.gratitude_entries
  ADD CONSTRAINT gratitude_entries_user_id_fkey
    FOREIGN KEY (user_id)
    REFERENCES auth.users(id)
    ON DELETE CASCADE;
