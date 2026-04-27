import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import type { ChatMessage } from "@/types/database";

const DEFAULT_FETCH_LIMIT = 100;

async function getUserId(): Promise<string | null> {
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

export function useChatMessages() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState<string | null>(null);

  // Fetches the most recent `limit` messages, ordered oldest→newest for FlatList.
  // Queries desc (matching the DB index), then reverses in JS — no extra sort work.
  const fetchMessages = useCallback(async (limit = DEFAULT_FETCH_LIMIT) => {
    setLoading(true);
    setError(null);
    const userId = await getUserId();
    if (!userId) { setLoading(false); return; }

    const { data, error: err } = await supabase
      .from("chat_messages")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (err) setError(err.message);
    else setMessages((data ?? []).reverse());
    setLoading(false);
  }, []);

  useEffect(() => { fetchMessages(); }, [fetchMessages]);

  // ── addMessage ─────────────────────────────────────────────────────────────
  // Inserts one message and optimistically appends it to local state.
  // Returns the inserted row so the caller gets the server-assigned id and
  // created_at without a full refetch (avoids list flash on every send).
  // Call once for the user turn, then again for the assistant reply.
  const addMessage = useCallback(async (
    role:    "user" | "assistant",
    content: string,
  ): Promise<ChatMessage | null> => {
    const userId = await getUserId();
    if (!userId) return null;

    const { data, error: err } = await supabase
      .from("chat_messages")
      .insert({ user_id: userId, role, content })
      .select()
      .single();

    if (err) { setError(err.message); return null; }
    setMessages((prev) => [...prev, data]);
    return data;
  }, []);

  // ── clearHistory ───────────────────────────────────────────────────────────
  // Deletes all messages for the user. Mapped to the "reset" button in chat.tsx
  // which currently calls setMessages([STARTER]). The screen should re-show its
  // local STARTER greeting after this returns true.
  const clearHistory = useCallback(async (): Promise<boolean> => {
    const userId = await getUserId();
    if (!userId) return false;

    const { error: err } = await supabase
      .from("chat_messages")
      .delete()
      .eq("user_id", userId);

    if (err) { setError(err.message); return false; }
    setMessages([]);
    return true;
  }, []);

  return {
    messages,
    loading,
    error,
    refetch:      fetchMessages,
    addMessage,
    clearHistory,
  };
}
