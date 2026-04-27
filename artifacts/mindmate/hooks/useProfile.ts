import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import type { Profile } from "@/types/database";

async function getUserId(): Promise<string | null> {
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    const userId = await getUserId();
    if (!userId) { setLoading(false); return; }

    const { data, error: err } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (err) setError(err.message);
    else setProfile(data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  // ── updateProfile ──────────────────────────────────────────────────────────
  // Upserts the profile row. Using upsert (not update) handles the edge case
  // where the auth trigger hasn't created the row yet.
  // Only display_name and avatar_url are forwarded — id and created_at are
  // never overwritten by the caller. supabase-js v2 strips undefined fields
  // from the upsert payload, so partial updates (one field only) are safe.
  const updateProfile = useCallback(async (
    updates: Partial<Profile>,
  ): Promise<Profile | null> => {
    const userId = await getUserId();
    if (!userId) return null;

    const { display_name, avatar_url } = updates;

    const { data, error: err } = await supabase
      .from("profiles")
      .upsert({ id: userId, display_name, avatar_url })
      .select()
      .single();

    if (err) { setError(err.message); return null; }
    setProfile(data);
    return data;
  }, []);

  return {
    profile,
    loading,
    error,
    refetch:       fetchProfile,
    updateProfile,
  };
}
