import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import type { JournalEntry } from "@/types/database";

async function getUserId(): Promise<string | null> {
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

export function useJournalEntries() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);

  const fetchEntries = useCallback(async () => {
    setLoading(true);
    setError(null);
    const userId = await getUserId();
    if (!userId) { setLoading(false); return; }

    const { data, error: err } = await supabase
      .from("journal_entries")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (err) setError(err.message);
    else setEntries(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchEntries(); }, [fetchEntries]);

  // ── addEntry ───────────────────────────────────────────────────────────────
  // Inserts a new entry. entry_date defaults to today in the DB (CURRENT_DATE).
  // Returns false if today already has an entry (unique constraint violation).
  const addEntry = useCallback(async (args: {
    title:    string;
    content:  string;
    mood:     number;
    tags?:    string[];
  }): Promise<boolean> => {
    const userId = await getUserId();
    if (!userId) return false;

    const { error: err } = await supabase.from("journal_entries").insert({
      user_id: userId,
      title:   args.title,
      content: args.content,
      mood:    args.mood,
      tags:    args.tags ?? [],
    });

    if (err) { setError(err.message); return false; }
    await fetchEntries();
    return true;
  }, [fetchEntries]);

  // ── updateEntry ────────────────────────────────────────────────────────────
  // Updates an existing entry by id. Only the provided fields are changed.
  const updateEntry = useCallback(async (
    id:   string,
    args: { title?: string; content?: string; mood?: number; tags?: string[] },
  ): Promise<boolean> => {
    const userId = await getUserId();
    if (!userId) return false;

    const { error: err } = await supabase
      .from("journal_entries")
      .update(args)
      .eq("id", id)
      .eq("user_id", userId);

    if (err) { setError(err.message); return false; }
    await fetchEntries();
    return true;
  }, [fetchEntries]);

  // ── deleteEntry ────────────────────────────────────────────────────────────
  const deleteEntry = useCallback(async (id: string): Promise<boolean> => {
    const userId = await getUserId();
    if (!userId) return false;

    const { error: err } = await supabase
      .from("journal_entries")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (err) { setError(err.message); return false; }
    await fetchEntries();
    return true;
  }, [fetchEntries]);

  // ── getStreak ──────────────────────────────────────────────────────────────
  // Counts consecutive calendar days backwards from today that each have an entry.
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

  // ── getTotalWords ──────────────────────────────────────────────────────────
  // Sum of word counts across all entries (matches the journal.tsx header stat).
  const getTotalWords = useCallback((): number => {
    return entries.reduce(
      (sum, e) => sum + e.content.split(/\s+/).filter(Boolean).length,
      0,
    );
  }, [entries]);

  return {
    entries,
    loading,
    error,
    refetch:     fetchEntries,
    addEntry,
    updateEntry,
    deleteEntry,
    getStreak,
    getTotalWords,
  };
}
