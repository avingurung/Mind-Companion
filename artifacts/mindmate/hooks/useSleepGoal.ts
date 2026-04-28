import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";

async function getUserId(): Promise<string | null> {
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

// Thin wrapper around profiles.sleep_goal_hours so the Sleep Tracker screen
// can read and update the goal without depending on the full useProfile hook.
export function useSleepGoal() {
  const [goalHours, setGoalHoursState] = useState<number>(7);
  const [loading,   setLoading]        = useState(true);
  const [error,     setError]          = useState<string | null>(null);

  const fetchGoal = useCallback(async () => {
    setLoading(true);
    setError(null);
    const userId = await getUserId();
    if (!userId) { setLoading(false); return; }

    const { data, error: err } = await supabase
      .from("profiles")
      .select("sleep_goal_hours")
      .eq("id", userId)
      .single();

    if (err) setError(err.message);
    else if (data) setGoalHoursState(data.sleep_goal_hours);
    setLoading(false);
  }, []);

  useEffect(() => { fetchGoal(); }, [fetchGoal]);

  // Upsert (not update) handles the edge case where the auth trigger hasn't
  // created the profile row yet — same guard used in useProfile.updateProfile.
  const setGoal = useCallback(async (hours: number): Promise<void> => {
    const userId = await getUserId();
    if (!userId) return;

    setGoalHoursState(hours); // optimistic update

    const { error: err } = await supabase
      .from("profiles")
      .upsert({ id: userId, sleep_goal_hours: hours });

    if (err) {
      setError(err.message);
      fetchGoal(); // roll back optimistic update on failure
    }
  }, [fetchGoal]);

  return { goalHours, setGoal, loading, error };
}
