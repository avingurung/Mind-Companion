import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  Keyboard,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";

import { useColors } from "@/hooks/useColors";

// ─── Types ────────────────────────────────────────────────────────────────────
interface JournalEntry {
  id: string;
  date: string;
  title: string;
  content: string;
  mood: number;     // 1-5
  tags: string[];
}

const STORAGE_KEY = "mindmate_journal_entries";

// ─── Data ─────────────────────────────────────────────────────────────────────
const MOODS = [
  { v: 1, emoji: "😔", label: "Sad",     color: "#6B7DB3" },
  { v: 2, emoji: "😰", label: "Anxious", color: "#F59E0B" },
  { v: 3, emoji: "😐", label: "Okay",    color: "#A78BFA" },
  { v: 4, emoji: "🙂", label: "Good",    color: "#7C3AED" },
  { v: 5, emoji: "🤩", label: "Amazing", color: "#6C63FF" },
];

const TAGS = ["Grateful","Reflective","Stressed","Happy","Anxious","Hopeful","Tired","Motivated","Sad","Calm"];

const PROMPTS = [
  "What made you smile today?",
  "What's one thing you're grateful for?",
  "How did you handle a challenge today?",
  "What are you looking forward to?",
  "Describe one moment of peace today.",
  "What would you tell your past self?",
  "What drained your energy today?",
  "What are three wins from today?",
];

function formatDate(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const yest  = new Date(); yest.setDate(yest.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yest.toDateString())  return "Yesterday";
  return d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
}

// ─── Entry card ───────────────────────────────────────────────────────────────
function EntryCard({
  entry,
  onPress,
  colors,
}: {
  entry: JournalEntry;
  onPress: () => void;
  colors: ReturnType<typeof useColors>;
}) {
  const mood = MOODS.find((m) => m.v === entry.mood) ?? MOODS[2];

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.88} style={[styles.entryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {/* Left accent bar */}
      <View style={[styles.entryAccent, { backgroundColor: mood.color }]} />

      <View style={{ flex: 1 }}>
        {/* Top row */}
        <View style={styles.entryTop}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.entryDate, { color: colors.mutedForeground }]}>
              {formatDate(entry.date)} · {formatTime(entry.date)}
            </Text>
            <Text style={[styles.entryTitle, { color: colors.foreground }]} numberOfLines={1}>
              {entry.title || "Untitled entry"}
            </Text>
          </View>
          <View style={[styles.moodBadge, { backgroundColor: mood.color + "18", borderColor: mood.color + "35" }]}>
            <Text style={{ fontSize: 16 }}>{mood.emoji}</Text>
          </View>
        </View>

        {/* Content preview */}
        <Text style={[styles.entryPreview, { color: colors.mutedForeground }]} numberOfLines={2}>
          {entry.content || "No content"}
        </Text>

        {/* Tags */}
        {entry.tags.length > 0 && (
          <View style={styles.entryTags}>
            {entry.tags.slice(0, 3).map((t) => (
              <View key={t} style={[styles.entryTag, { backgroundColor: "#6C63FF12", borderColor: "#6C63FF25" }]}>
                <Text style={styles.entryTagText}>{t}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

// ─── Editor ───────────────────────────────────────────────────────────────────
function Editor({
  initial,
  onSave,
  onCancel,
  colors,
  insets,
}: {
  initial?: Partial<JournalEntry>;
  onSave: (e: Omit<JournalEntry, "id" | "date">) => void;
  onCancel: () => void;
  colors: ReturnType<typeof useColors>;
  insets: { top: number; bottom: number };
}) {
  const [title,   setTitle]   = useState(initial?.title   ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [mood,    setMood]    = useState(initial?.mood    ?? 3);
  const [tags,    setTags]    = useState<string[]>(initial?.tags ?? []);
  const [prompt,  setPrompt]  = useState(() => PROMPTS[Math.floor(Math.random() * PROMPTS.length)]);

  const toggleTag = (t: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTags((prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]);
  };

  const topPad    = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <LinearGradient colors={["#6C63FF", "#9B8FFF"]} style={[styles.editorHeader, { paddingTop: topPad + 8 }]}>
        <View style={styles.editorHeaderRow}>
          <TouchableOpacity onPress={onCancel} style={styles.editorHeaderBtn} activeOpacity={0.8}>
            <Feather name="x" size={20} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.editorHeaderTitle}>{initial?.id ? "Edit Entry" : "New Entry"}</Text>
          <TouchableOpacity
            onPress={() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); onSave({ title, content, mood, tags }); }}
            style={[styles.editorHeaderBtn, styles.editorSaveBtn]}
            activeOpacity={0.8}
          >
            <Feather name="check" size={18} color="#6C63FF" />
          </TouchableOpacity>
        </View>

        {/* Mood selector */}
        <View style={styles.moodRow}>
          {MOODS.map((m) => (
            <TouchableOpacity
              key={m.v}
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setMood(m.v); }}
              style={[
                styles.moodBtn,
                mood === m.v && { backgroundColor: "rgba(255,255,255,0.28)", borderColor: "rgba(255,255,255,0.5)" },
              ]}
              activeOpacity={0.8}
            >
              <Text style={styles.moodBtnEmoji}>{m.emoji}</Text>
              <Text style={[styles.moodBtnLabel, { opacity: mood === m.v ? 1 : 0.65 }]}>{m.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </LinearGradient>

      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={[styles.editorBody, { paddingBottom: bottomPad + 40 }]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Prompt */}
        <TouchableOpacity
          onPress={() => setPrompt(PROMPTS[Math.floor(Math.random() * PROMPTS.length)])}
          style={[styles.promptBubble, { backgroundColor: "#6C63FF12", borderColor: "#6C63FF25" }]}
          activeOpacity={0.8}
        >
          <Feather name="zap" size={13} color="#6C63FF" />
          <Text style={styles.promptText}>{prompt}</Text>
          <Feather name="refresh-cw" size={12} color="#6C63FF" style={{ marginLeft: "auto" }} />
        </TouchableOpacity>

        {/* Title */}
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Give your entry a title…"
          placeholderTextColor={colors.mutedForeground}
          style={[styles.titleInput, { color: colors.foreground, borderBottomColor: colors.border }]}
        />

        {/* Body */}
        <TextInput
          value={content}
          onChangeText={setContent}
          placeholder={`Start writing… or tap the prompt above for inspiration.`}
          placeholderTextColor={colors.mutedForeground}
          multiline
          style={[styles.bodyInput, { color: colors.foreground }]}
          textAlignVertical="top"
        />

        {/* Tags */}
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>Tags</Text>
        <View style={styles.tagGrid}>
          {TAGS.map((t) => (
            <TouchableOpacity
              key={t}
              onPress={() => toggleTag(t)}
              style={[
                styles.tagChip,
                {
                  backgroundColor: tags.includes(t) ? "#6C63FF" : colors.secondary,
                  borderColor: tags.includes(t) ? "#6C63FF" : colors.border,
                },
              ]}
              activeOpacity={0.8}
            >
              <Text style={[styles.tagChipText, { color: tags.includes(t) ? "#fff" : colors.mutedForeground }]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function JournalScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const topPadding    = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  const [entries,    setEntries]    = useState<JournalEntry[]>([]);
  const [editing,    setEditing]    = useState<Partial<JournalEntry> | null>(null);
  const [search,     setSearch]     = useState("");
  const [filterMood, setFilterMood] = useState<number | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) setEntries(JSON.parse(raw));
    });
  }, []);

  const persist = useCallback(async (updated: JournalEntry[]) => {
    setEntries(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }, []);

  const handleSave = useCallback(
    async (data: Omit<JournalEntry, "id" | "date">) => {
      if (editing?.id) {
        const updated = entries.map((e) =>
          e.id === editing.id ? { ...e, ...data } : e
        );
        await persist(updated);
      } else {
        const entry: JournalEntry = {
          id: Date.now().toString(),
          date: new Date().toISOString(),
          ...data,
        };
        await persist([entry, ...entries]);
      }
      setEditing(null);
    },
    [editing, entries, persist]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      await persist(entries.filter((e) => e.id !== id));
    },
    [entries, persist]
  );

  // Filtered entries
  const filtered = entries.filter((e) => {
    const matchSearch =
      !search ||
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.content.toLowerCase().includes(search.toLowerCase());
    const matchMood = filterMood === null || e.mood === filterMood;
    return matchSearch && matchMood;
  });

  const totalWords = entries.reduce(
    (s, e) => s + e.content.split(/\s+/).filter(Boolean).length,
    0
  );
  const streak = (() => {
    if (entries.length === 0) return 0;
    const days = new Set(entries.map((e) => new Date(e.date).toDateString()));
    let s = 0, cursor = new Date();
    while (days.has(cursor.toDateString())) { s++; cursor.setDate(cursor.getDate() - 1); }
    return s;
  })();

  // Show editor overlay
  if (editing !== null) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Editor
          initial={editing}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
          colors={colors}
          insets={{ top: insets.top, bottom: insets.bottom }}
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={["#6C63FF", "#9B8FFF", "#C4B5FD"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: topPadding + 8 }]}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.8}>
            <Feather name="arrow-left" size={20} color="#fff" />
          </TouchableOpacity>
          <View style={{ alignItems: "center" }}>
            <Text style={styles.headerEmoji}>📔</Text>
            <Text style={styles.headerTitle}>My Journal</Text>
          </View>
          <TouchableOpacity
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setEditing({}); }}
            style={styles.newBtn}
            activeOpacity={0.8}
          >
            <Feather name="plus" size={18} color="#6C63FF" />
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{entries.length}</Text>
            <Text style={styles.statLabel}>Entries</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{streak}</Text>
            <Text style={styles.statLabel}>Day streak</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{totalWords}</Text>
            <Text style={styles.statLabel}>Words written</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: bottomPadding + 40 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Search bar */}
        <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search entries…"
            placeholderTextColor={colors.mutedForeground}
            style={[styles.searchInput, { color: colors.foreground }]}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Feather name="x" size={14} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>

        {/* Mood filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.moodFilter}>
          <TouchableOpacity
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setFilterMood(null); }}
            style={[styles.filterChip, { backgroundColor: filterMood === null ? "#6C63FF" : colors.secondary, borderColor: filterMood === null ? "#6C63FF" : colors.border }]}
            activeOpacity={0.8}
          >
            <Text style={[styles.filterChipText, { color: filterMood === null ? "#fff" : colors.mutedForeground }]}>All</Text>
          </TouchableOpacity>
          {MOODS.map((m) => (
            <TouchableOpacity
              key={m.v}
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setFilterMood(filterMood === m.v ? null : m.v); }}
              style={[
                styles.filterChip,
                { backgroundColor: filterMood === m.v ? m.color : colors.secondary, borderColor: filterMood === m.v ? m.color : colors.border },
              ]}
              activeOpacity={0.8}
            >
              <Text style={styles.filterEmoji}>{m.emoji}</Text>
              <Text style={[styles.filterChipText, { color: filterMood === m.v ? "#fff" : colors.mutedForeground }]}>{m.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Write prompt card (no entries yet) */}
        {entries.length === 0 && (
          <TouchableOpacity
            onPress={() => setEditing({})}
            activeOpacity={0.88}
            style={[styles.ctaCard, { borderColor: "#6C63FF30" }]}
          >
            <LinearGradient colors={["#6C63FF12", "#A78BFA08"]} style={styles.ctaGrad}>
              <Text style={styles.ctaEmoji}>✍️</Text>
              <Text style={[styles.ctaTitle, { color: colors.foreground }]}>Write your first entry</Text>
              <Text style={[styles.ctaSub, { color: colors.mutedForeground }]}>
                Journaling for just 5 minutes a day can significantly reduce stress and improve mental clarity.
              </Text>
              <View style={styles.ctaBtn}>
                <LinearGradient colors={["#6C63FF", "#9B8FFF"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.ctaBtnGrad}>
                  <Feather name="edit-3" size={16} color="#fff" />
                  <Text style={styles.ctaBtnText}>Start Journaling</Text>
                </LinearGradient>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        )}

        {/* Entries */}
        {filtered.map((entry) => (
          <EntryCard
            key={entry.id}
            entry={entry}
            onPress={() => setEditing(entry)}
            colors={colors}
          />
        ))}

        {/* Empty search state */}
        {entries.length > 0 && filtered.length === 0 && (
          <View style={styles.emptySearch}>
            <Text style={{ fontSize: 36 }}>🔍</Text>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No matching entries</Text>
            <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>Try a different search or mood filter.</Text>
          </View>
        )}

        {/* New entry FAB hint when there are entries */}
        {entries.length > 0 && (
          <TouchableOpacity
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setEditing({}); }}
            activeOpacity={0.88}
            style={styles.fab}
          >
            <LinearGradient colors={["#6C63FF", "#9B8FFF"]} style={styles.fabGrad}>
              <Feather name="edit-3" size={20} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerEmoji: {
    fontSize: 30,
    marginBottom: 2,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  newBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  statsRow: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 10,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statNum: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },
  statLabel: {
    color: "rgba(255,255,255,0.65)",
    fontSize: 11,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  body: {
    padding: 16,
    gap: 12,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 16,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    padding: 0,
  },
  moodFilter: {
    gap: 8,
    paddingVertical: 2,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterEmoji: {
    fontSize: 14,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  entryCard: {
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: "row",
    overflow: "hidden",
  },
  entryAccent: {
    width: 4,
    borderRadius: 4,
  },
  entryTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 14,
    paddingBottom: 6,
  },
  entryDate: {
    fontSize: 11,
    marginBottom: 2,
  },
  entryTitle: {
    fontSize: 15,
    fontWeight: "600",
  },
  moodBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  entryPreview: {
    fontSize: 13,
    lineHeight: 20,
    paddingHorizontal: 14,
    paddingBottom: 10,
  },
  entryTags: {
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 14,
    paddingBottom: 12,
    flexWrap: "wrap",
  },
  entryTag: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
  },
  entryTagText: {
    fontSize: 11,
    color: "#6C63FF",
    fontWeight: "500",
  },
  ctaCard: {
    borderRadius: 22,
    borderWidth: 1,
    overflow: "hidden",
  },
  ctaGrad: {
    padding: 24,
    alignItems: "center",
    gap: 8,
  },
  ctaEmoji: {
    fontSize: 48,
  },
  ctaTitle: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  ctaSub: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    maxWidth: 280,
  },
  ctaBtn: {
    borderRadius: 16,
    overflow: "hidden",
    marginTop: 8,
    alignSelf: "stretch",
  },
  ctaBtnGrad: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
  },
  ctaBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  emptySearch: {
    alignItems: "center",
    paddingVertical: 40,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  emptySub: {
    fontSize: 13,
    textAlign: "center",
  },
  fab: {
    alignSelf: "flex-end",
    borderRadius: 28,
    overflow: "hidden",
    marginTop: 4,
    shadowColor: "#6C63FF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  fabGrad: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
  },
  // Editor styles
  editorHeader: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  editorHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  editorHeaderBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  editorSaveBtn: {
    backgroundColor: "#fff",
  },
  editorHeaderTitle: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
  },
  moodRow: {
    flexDirection: "row",
    gap: 8,
  },
  moodBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    gap: 2,
  },
  moodBtnEmoji: {
    fontSize: 22,
  },
  moodBtnLabel: {
    color: "#fff",
    fontSize: 9,
    fontWeight: "600",
  },
  editorBody: {
    padding: 16,
    gap: 12,
  },
  promptBubble: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  promptText: {
    flex: 1,
    fontSize: 13,
    color: "#6C63FF",
    fontStyle: "italic",
    fontWeight: "500",
  },
  titleInput: {
    fontSize: 20,
    fontWeight: "700",
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  bodyInput: {
    fontSize: 15,
    lineHeight: 24,
    minHeight: 180,
    paddingTop: 4,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  tagGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tagChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  tagChipText: {
    fontSize: 13,
    fontWeight: "500",
  },
});
