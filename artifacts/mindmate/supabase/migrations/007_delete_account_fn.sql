-- ============================================================
-- Migration 007: delete_my_account RPC
--
-- Lets an authenticated user permanently delete their own account.
-- SECURITY DEFINER is required because only superusers can DELETE
-- from auth.users directly; the function runs with owner privileges.
--
-- All app data (mood_checkins, sleep_logs, gratitude_entries, etc.)
-- is removed automatically via ON DELETE CASCADE on each table's
-- user_id → auth.users(id) foreign key.
--
-- Run this in the Supabase SQL Editor before enabling the UI.
-- ============================================================

CREATE OR REPLACE FUNCTION public.delete_my_account()
  RETURNS void
  LANGUAGE plpgsql
  SECURITY DEFINER
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Deleting the auth row cascades to every public.* table that
  -- references auth.users(id) ON DELETE CASCADE.
  DELETE FROM auth.users WHERE id = auth.uid();
END;
$$;

-- Restrict execution to signed-in users only.
REVOKE ALL ON FUNCTION public.delete_my_account() FROM PUBLIC;
GRANT  EXECUTE ON FUNCTION public.delete_my_account() TO authenticated;
