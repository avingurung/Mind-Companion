-- Migration 009: copy display_name from auth metadata into the profile row.
--
-- The original handle_new_user() trigger inserted only the user id,
-- leaving display_name NULL even when the client passed
-- options: { data: { display_name: "..." } } during signUp.
-- This update makes the trigger read raw_user_meta_data so the name
-- is available immediately after account creation.

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'display_name'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$;
