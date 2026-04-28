import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import type { GratitudeEntry } from "@/types/database";

async function getUserId(): Promise<string | null> {
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

export function useGratitudeEntries() {
  const [entries, setEntries] = useState<GratitudeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  const fetchEntries = useCallback(async () => {
    setLoading(true);
    setError(null);
    const userId = await getUserId();
    if (!userId) { setLoading(false); return; }

    const { data, error: err } = await supabase
      .from("gratitude_entries")
      .select("*")
      .eq("user_id", userId)
      .order("entry_date", { ascending: false });

    if (err) setError(err.message);
    else setEntries(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchEntries(); }, [fetchEntries]);

  // ── getTodaysEntry ─────────────────────────────────────────────────────────
  const getTodaysEntry = useCallback((): GratitudeEntry | undefined => {
    const today = new Date().toISOString().split("T")[0];
    return entries.find((e) => e.entry_date === today);
  }, [entries]);

  // ── addEntry ───────────────────────────────────────────────────────────────
  // Returns false on unique-constraint violation (today already has an entry).
  const addEntry = useCallback(async (
    items: [string, string, string],
  ): Promise<boolean> => {
    const userId = await getUserId();
    if (!userId) return false;

    const { error: err } = await supabase.from("gratitude_entries").insert({
      user_id: userId,
      item_1:  items[0],
      item_2:  items[1],
      item_3:  items[2],
    });

    if (err) { setError(err.message); return false; }
    await fetchEntries();
    return true;
  }, [fetchEntries]);

  // ── updateEntry ────────────────────────────────────────────────────────────
  const updateEntry = useCallback(async (
    id:    string,
    items: [string, string, string],
  ): Promise<boolean> => {
    const userId = await getUserId();
    if (!userId) return false;

    const { error: err } = await supabase
      .from("gratitude_entries")
      .update({ item_1: items[0], item_2: items[1], item_3: items[2] })
      .eq("id", id)
      .eq("user_id", userId);

    if (err) { setError(err.message); return false; }
    await fetchEntries();
    return true;
  }, [fetchEntries]);

  // ── getStreak ──────────────────────────────────────────────────────────────
  const getStreak = useCallback((): number => {
    const activeDays = new Set(entries.map((e) => e.entry_date));
    let streak = 0;
    const cursor = new Date();
    while (true) {
      const key = cursor.toISOString().split("T")[0];
      if (!activeDays.has(key)) break;
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }, [entries]);

  return {
    entries,
    loading,
    error,
    refetch:         fetchEntries,
    getTodaysEntry,
    addEntry,
    updateEntry,
    getStreak,
  };
}
