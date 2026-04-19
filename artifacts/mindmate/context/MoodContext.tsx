import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type MoodEntry = {
  id: string;
  mood: number;
  note: string;
  tags: string[];
  date: string;
};

type MoodContextType = {
  todayMood: number | null;
  setTodayMood: (mood: number) => void;
  history: MoodEntry[];
  addEntry: (entry: MoodEntry) => void;
};

const MoodContext = createContext<MoodContextType>({
  todayMood: null,
  setTodayMood: () => {},
  history: [],
  addEntry: () => {},
});

const STORAGE_KEY = "mindmate_mood_history";
const TODAY_KEY = "mindmate_today_mood";

export function MoodProvider({ children }: { children: React.ReactNode }) {
  const [todayMood, setTodayMoodState] = useState<number | null>(null);
  const [history, setHistory] = useState<MoodEntry[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const storedHistory = await AsyncStorage.getItem(STORAGE_KEY);
        if (storedHistory) {
          setHistory(JSON.parse(storedHistory));
        }
        const storedToday = await AsyncStorage.getItem(TODAY_KEY);
        if (storedToday) {
          const parsed = JSON.parse(storedToday);
          if (parsed.date === new Date().toDateString()) {
            setTodayMoodState(parsed.mood);
          }
        }
      } catch (e) {}
    })();
  }, []);

  const setTodayMood = async (mood: number) => {
    setTodayMoodState(mood);
    try {
      await AsyncStorage.setItem(
        TODAY_KEY,
        JSON.stringify({ mood, date: new Date().toDateString() })
      );
    } catch (e) {}
  };

  const addEntry = async (entry: MoodEntry) => {
    const updated = [...history, entry];
    setHistory(updated);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {}
  };

  return (
    <MoodContext.Provider value={{ todayMood, setTodayMood, history, addEntry }}>
      {children}
    </MoodContext.Provider>
  );
}

export function useMoodStore() {
  return useContext(MoodContext);
}
