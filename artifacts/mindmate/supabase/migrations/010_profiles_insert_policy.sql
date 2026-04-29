-- Migration 010: allow users to upsert their own profile row.
--
-- The original schema intentionally omitted an INSERT policy because the
-- handle_new_user() trigger (security definer) creates the row. However,
-- PostgreSQL requires an INSERT policy to be present when the client runs
-- INSERT ... ON CONFLICT DO UPDATE (upsert), even if the row already exists
-- and the statement ends up doing an UPDATE. Without this policy the
-- client-side upsert in signup.tsx silently fails, leaving display_name NULL.

CREATE POLICY "profiles: own insert"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);
