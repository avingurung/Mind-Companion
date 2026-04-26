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
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Animated, {
  FadeInDown,
  FadeInRight,
  FadeInUp,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useColors } from "@/hooks/useColors";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface JournalEntry {
  id: string;
  date: string;
  title: string;
  content: string;
  mood: number;
  tags: string[];
}

const STORAGE_KEY = "mindmate_journal_entries";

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
  "How did you show kindness today?",
  "What emotion dominated your day?",
];

function formatDate(iso: string) {
  const d     = new Date(iso);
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
function EntryCard({ entry, onPress, index }: { entry: JournalEntry; onPress: () => void; index: number }) {
  const colors = useColors();
  const mood   = MOODS.find((m) => m.v === entry.mood) ?? MOODS[2];
  const scale  = useSharedValue(1);
  const style  = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const wordCount = entry.content.split(/\s+/).filter(Boolean).length;

  return (
    <Animated.View entering={FadeInRight.delay(index * 60).springify()} style={style}>
      <TouchableOpacity
        onPressIn={() => { scale.value = withSpring(0.98, { damping: 12 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 12 }); }}
        onPress={onPress}
        activeOpacity={1}
        style={[styles.entryCard, { backgroundColor: colors.card, borderColor: mood.color + "30" }]}
      >
        <View style={[styles.entryAccent, { backgroundColor: mood.color }]} />
        <View style={{ flex: 1, padding: 14 }}>
          <View style={styles.entryTop}>
            <View style={{ flex: 1 }}>
              <View style={styles.entryMeta}>
                <View style={[styles.typeBadge, { backgroundColor: mood.color + "18" }]}>
                  <Text style={[styles.typeBadgeText, { color: mood.color }]}>{mood.label}</Text>
                </View>
                <Text style={[styles.entryDate, { color: colors.mutedForeground }]}>
                  {formatDate(entry.date)} · {formatTime(entry.date)}
                </Text>
              </View>
              <Text style={[styles.entryTitle, { color: colors.foreground }]} numberOfLines={1}>
                {entry.title || "Untitled entry"}
              </Text>
            </View>
            <View style={[styles.moodBadge, { backgroundColor: mood.color + "18", borderColor: mood.color + "30" }]}>
              <Text style={{ fontSize: 22 }}>{mood.emoji}</Text>
            </View>
          </View>

          <Text style={[styles.entryPreview, { color: colors.mutedForeground }]} numberOfLines={2}>
            {entry.content || "No content"}
          </Text>

          <View style={styles.entryFooter}>
            {entry.tags.length > 0 && (
              <View style={styles.entryTags}>
                {entry.tags.slice(0, 3).map((t) => (
                  <View key={t} style={[styles.entryTag, { backgroundColor: "#6C63FF12", borderColor: "#6C63FF25" }]}>
                    <Text style={styles.entryTagText}>{t}</Text>
                  </View>
                ))}
              </View>
            )}
            <Text style={[styles.wordCount, { color: colors.mutedForeground }]}>{wordCount} words</Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── Editor ───────────────────────────────────────────────────────────────────
function Editor({
  initial, onSave, onCancel,
}: {
  initial?: Partial<JournalEntry>;
  onSave: (e: Omit<JournalEntry, "id" | "date">) => void;
  onCancel: () => void;
}) {
  const colors    = useColors();
  const insets    = useSafeAreaInsets();
  const topPad    = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [title,   setTitle]   = useState(initial?.title   ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [mood,    setMood]    = useState(initial?.mood    ?? 3);
  const [tags,    setTags]    = useState<string[]>(initial?.tags ?? []);
  const [prompt,  setPrompt]  = useState(() => PROMPTS[Math.floor(Math.random() * PROMPTS.length)]);
  const [focused, setFocused] = useState(false);

  const toggleTag = (t: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTags((prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]);
  };

  const wordCount = content.split(/\s+/).filter(Boolean).length;
  const selectedMood = MOODS.find((m) => m.v === mood)!;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      {/* Editor header */}
      <LinearGradient
        colors={["#1A1838", "#201E42"]}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={[styles.editorHeader, { paddingTop: topPad + 8 }]}
      >
        <View style={styles.editorHeaderDecor} />
        <View style={styles.editorHeaderRow}>
          <TouchableOpacity onPress={onCancel} style={styles.editorHeaderBtn} activeOpacity={0.8}>
            <Feather name="x" size={20} color="#fff" />
          </TouchableOpacity>
          <View style={{ alignItems: "center" }}>
            <Text style={styles.editorHeaderTitle}>{initial?.id ? "Edit Entry" : "New Entry"}</Text>
            <Text style={styles.editorHeaderSub}>{wordCount} words</Text>
          </View>
          <TouchableOpacity
            onPress={() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); onSave({ title, content, mood, tags }); }}
            style={styles.editorSaveBtn}
            activeOpacity={0.8}
          >
            <Feather name="check" size={16} color="#6C63FF" />
            <Text style={styles.editorSaveBtnText}>Save</Text>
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
                mood === m.v
                  ? { backgroundColor: "rgba(255,255,255,0.28)", borderColor: "rgba(255,255,255,0.5)" }
                  : { borderColor: "rgba(255,255,255,0.15)" },
              ]}
              activeOpacity={0.8}
            >
              <Text style={styles.moodBtnEmoji}>{m.emoji}</Text>
              <Text style={[styles.moodBtnLabel, { opacity: mood === m.v ? 1 : 0.55 }]}>{m.label}</Text>
              {mood === m.v && <View style={[styles.moodBtnDot, { backgroundColor: m.color }]} />}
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
          <View style={styles.refreshBtn}>
            <Feather name="refresh-cw" size={12} color="#6C63FF" />
          </View>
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
        <View style={[styles.bodyWrapper, focused && { borderColor: "#6C63FF40" }, { borderColor: colors.border }]}>
          <TextInput
            value={content}
            onChangeText={setContent}
            placeholder="Start writing… or tap the prompt above for inspiration."
            placeholderTextColor={colors.mutedForeground}
            multiline
            style={[styles.bodyInput, { color: colors.foreground }]}
            textAlignVertical="top"
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
          />
          <Text style={[styles.bodyWordCount, { color: colors.mutedForeground }]}>{wordCount} words</Text>
        </View>

        {/* Tags */}
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>How would you tag this entry?</Text>
        <View style={styles.tagGrid}>
          {TAGS.map((t) => (
            <TouchableOpacity
              key={t}
              onPress={() => toggleTag(t)}
              style={[
                styles.tagChip,
                tags.includes(t)
                  ? { backgroundColor: "#6C63FF", borderColor: "#6C63FF" }
                  : { backgroundColor: colors.card, borderColor: colors.border },
              ]}
              activeOpacity={0.8}
            >
              {tags.includes(t) && <Feather name="check" size={11} color="#fff" />}
              <Text style={[styles.tagChipText, { color: tags.includes(t) ? "#fff" : colors.mutedForeground }]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Save button */}
        <TouchableOpacity
          onPress={() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); onSave({ title, content, mood, tags }); }}
          activeOpacity={0.88}
          style={styles.saveBigWrapper}
        >
          <LinearGradient colors={["#6C63FF", "#8B5CF6"]} style={styles.saveBigBtn}>
            <Feather name="save" size={18} color="#fff" />
            <Text style={styles.saveBigText}>Save Entry</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function JournalScreen() {
  const colors        = useColors();
  const insets        = useSafeAreaInsets();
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

  const handleSave = useCallback(async (data: Omit<JournalEntry, "id" | "date">) => {
    if (editing?.id) {
      await persist(entries.map((e) => e.id === editing.id ? { ...e, ...data } : e));
    } else {
      await persist([{ id: Date.now().toString(), date: new Date().toISOString(), ...data }, ...entries]);
    }
    setEditing(null);
  }, [editing, entries, persist]);

  const filtered = entries.filter((e) => {
    const matchSearch = !search || e.title.toLowerCase().includes(search.toLowerCase()) || e.content.toLowerCase().includes(search.toLowerCase());
    const matchMood   = filterMood === null || e.mood === filterMood;
    return matchSearch && matchMood;
  });

  const totalWords = entries.reduce((s, e) => s + e.content.split(/\s+/).filter(Boolean).length, 0);
  const streak = (() => {
    if (!entries.length) return 0;
    const days = new Set(entries.map((e) => new Date(e.date).toDateString()));
    let s = 0, cursor = new Date();
    while (days.has(cursor.toDateString())) { s++; cursor.setDate(cursor.getDate() - 1); }
    return s;
  })();

  if (editing !== null) {
    return <View style={{ flex: 1 }}><Editor initial={editing} onSave={handleSave} onCancel={() => setEditing(null)} /></View>;
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={["#1A1838", "#201E42"]}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: topPadding + 8 }]}
      >
        <View style={styles.headerDecor1} />
        <View style={styles.headerDecor2} />

        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.8}>
            <Feather name="arrow-left" size={20} color="#fff" />
          </TouchableOpacity>
          <View style={{ alignItems: "center", gap: 4 }}>
            <Text style={styles.headerEmoji}>📔</Text>
            <Text style={styles.headerTitle}>My Journal</Text>
          </View>
          <TouchableOpacity
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setEditing({}); }}
            style={styles.newBtn}
            activeOpacity={0.8}
          >
            <Feather name="plus" size={18} color="#A78BFA" />
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <Animated.View entering={FadeInDown.delay(60).springify()} style={styles.statsRow}>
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
            <Text style={styles.statNum}>{totalWords.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Words</Text>
          </View>
        </Animated.View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: bottomPadding + 100 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Search */}
        <Animated.View entering={FadeInDown.delay(0).springify()} style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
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
        </Animated.View>

        {/* Mood filter */}
        <Animated.View entering={FadeInDown.delay(40).springify()}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.moodFilter}>
            <TouchableOpacity
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setFilterMood(null); }}
              style={[styles.filterChip, filterMood === null ? { backgroundColor: "#6C63FF", borderColor: "#6C63FF" } : { backgroundColor: colors.card, borderColor: colors.border }]}
              activeOpacity={0.8}
            >
              <Text style={[styles.filterChipText, { color: filterMood === null ? "#fff" : colors.mutedForeground }]}>All {entries.length > 0 ? `(${entries.length})` : ""}</Text>
            </TouchableOpacity>
            {MOODS.map((m) => (
              <TouchableOpacity
                key={m.v}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setFilterMood(filterMood === m.v ? null : m.v); }}
                style={[styles.filterChip, filterMood === m.v ? { backgroundColor: m.color, borderColor: m.color } : { backgroundColor: colors.card, borderColor: colors.border }]}
                activeOpacity={0.8}
              >
                <Text style={styles.filterEmoji}>{m.emoji}</Text>
                <Text style={[styles.filterChipText, { color: filterMood === m.v ? "#fff" : colors.mutedForeground }]}>{m.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>

        {/* Empty state */}
        {entries.length === 0 && (
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <TouchableOpacity onPress={() => setEditing({})} activeOpacity={0.88} style={[styles.ctaCard, { borderColor: "#6C63FF30" }]}>
              <LinearGradient colors={["#6C63FF12", "#A78BFA08"]} style={styles.ctaGrad}>
                <Text style={styles.ctaEmoji}>✍️</Text>
                <Text style={[styles.ctaTitle, { color: colors.foreground }]}>Write your first entry</Text>
                <Text style={[styles.ctaSub, { color: colors.mutedForeground }]}>
                  Journaling for just 5 minutes a day can significantly reduce stress and improve mental clarity.
                </Text>
                <View style={styles.ctaBtnWrapper}>
                  <LinearGradient colors={["#6C63FF", "#9B8FFF"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.ctaBtn}>
                    <Feather name="edit-3" size={16} color="#fff" />
                    <Text style={styles.ctaBtnText}>Start Journaling</Text>
                  </LinearGradient>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        )}

        {/* Entries */}
        {filtered.map((entry, i) => (
          <EntryCard key={entry.id} entry={entry} onPress={() => setEditing(entry)} index={i} />
        ))}

        {/* Empty search */}
        {entries.length > 0 && filtered.length === 0 && (
          <Animated.View entering={FadeInDown.springify()} style={styles.emptySearch}>
            <Text style={{ fontSize: 40 }}>🔍</Text>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No matching entries</Text>
            <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>Try a different search or mood filter.</Text>
          </Animated.View>
        )}

        {/* FAB */}
        {entries.length > 0 && (
          <Animated.View entering={FadeInUp.delay(200).springify()} style={styles.fabWrapper}>
            <TouchableOpacity
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setEditing({}); }}
              activeOpacity={0.88}
            >
              <LinearGradient colors={["#6C63FF", "#9B8FFF"]} style={styles.fab}>
                <Feather name="edit-3" size={20} color="#fff" />
                <Text style={styles.fabText}>New entry</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingBottom: 24, overflow: "hidden" },
  headerDecor1: { position: "absolute", width: 180, height: 180, borderRadius: 90, backgroundColor: "rgba(255,255,255,0.06)", top: -50, right: -30 },
  headerDecor2: { position: "absolute", width: 100, height: 100, borderRadius: 50, backgroundColor: "rgba(255,255,255,0.04)", bottom: -20, left: 40 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.18)", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.2)" },
  headerEmoji: { fontSize: 32, textAlign: "center" },
  headerTitle: { color: "#fff", fontSize: 22, fontWeight: "800", letterSpacing: -0.5, textAlign: "center" },
  newBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.18)", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.2)" },
  statsRow: { flexDirection: "row", backgroundColor: "rgba(255,255,255,0.14)", borderRadius: 20, paddingVertical: 16, paddingHorizontal: 10, borderWidth: 1, borderColor: "rgba(255,255,255,0.15)" },
  statItem: { flex: 1, alignItems: "center", gap: 3 },
  statNum: { color: "#fff", fontSize: 20, fontWeight: "800", letterSpacing: -0.5 },
  statLabel: { color: "rgba(255,255,255,0.55)", fontSize: 11, fontWeight: "500" },
  statDivider: { width: 0.5, height: 32, backgroundColor: "rgba(255,255,255,0.2)" },
  body: { padding: 16, gap: 10 },
  searchBar: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 18, borderWidth: 0.5 },
  searchInput: { flex: 1, fontSize: 14, padding: 0 },
  moodFilter: { gap: 8, paddingVertical: 2 },
  filterChip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 22, borderWidth: 0.5 },
  filterEmoji: { fontSize: 14 },
  filterChipText: { fontSize: 13, fontWeight: "600" },
  entryCard: { borderRadius: 20, borderWidth: 1, flexDirection: "row", overflow: "hidden" },
  entryAccent: { width: 4 },
  entryTop: { flexDirection: "row", alignItems: "flex-start", gap: 10, marginBottom: 6 },
  entryMeta: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4, flexWrap: "wrap" },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  typeBadgeText: { fontSize: 10, fontWeight: "700" },
  entryDate: { fontSize: 11 },
  entryTitle: { fontSize: 15, fontWeight: "700", letterSpacing: -0.2 },
  moodBadge: { width: 42, height: 42, borderRadius: 13, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  entryPreview: { fontSize: 13, lineHeight: 20, marginBottom: 10 },
  entryFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  entryTags: { flexDirection: "row", gap: 5, flexWrap: "wrap", flex: 1 },
  entryTag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, borderWidth: 1 },
  entryTagText: { fontSize: 10, color: "#6C63FF", fontWeight: "600" },
  wordCount: { fontSize: 11, fontWeight: "500" },
  ctaCard: { borderRadius: 24, borderWidth: 1, overflow: "hidden" },
  ctaGrad: { padding: 28, alignItems: "center", gap: 10 },
  ctaEmoji: { fontSize: 52 },
  ctaTitle: { fontSize: 20, fontWeight: "800", textAlign: "center", letterSpacing: -0.3 },
  ctaSub: { fontSize: 14, lineHeight: 22, textAlign: "center", maxWidth: 280 },
  ctaBtnWrapper: { borderRadius: 20, overflow: "hidden", alignSelf: "stretch", marginTop: 4 },
  ctaBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 15 },
  ctaBtnText: { color: "#fff", fontSize: 15, fontWeight: "800" },
  emptySearch: { alignItems: "center", paddingVertical: 48, gap: 10 },
  emptyTitle: { fontSize: 18, fontWeight: "700", letterSpacing: -0.3 },
  emptySub: { fontSize: 13, textAlign: "center" },
  fabWrapper: { alignSelf: "flex-end", marginTop: 8 },
  fab: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 20, paddingVertical: 14, borderRadius: 28 },
  fabText: { color: "#fff", fontSize: 14, fontWeight: "700" },
  // Editor styles
  editorHeader: { paddingHorizontal: 20, paddingBottom: 20, overflow: "hidden" },
  editorHeaderDecor: { position: "absolute", width: 160, height: 160, borderRadius: 80, backgroundColor: "rgba(255,255,255,0.06)", top: -40, right: -20 },
  editorHeaderRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 18 },
  editorHeaderBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.18)", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.2)" },
  editorHeaderTitle: { color: "#fff", fontSize: 17, fontWeight: "800", letterSpacing: -0.3 },
  editorHeaderSub: { color: "rgba(255,255,255,0.6)", fontSize: 12, textAlign: "center", marginTop: 2 },
  editorSaveBtn: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "rgba(108,99,255,0.25)", paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, borderWidth: 1, borderColor: "rgba(167,139,250,0.3)" },
  editorSaveBtnText: { color: "#C4B5FD", fontSize: 13, fontWeight: "800" },
  moodRow: { flexDirection: "row", gap: 8 },
  moodBtn: { flex: 1, alignItems: "center", paddingVertical: 9, borderRadius: 16, borderWidth: 1, gap: 3, position: "relative" },
  moodBtnEmoji: { fontSize: 22 },
  moodBtnLabel: { color: "#fff", fontSize: 9, fontWeight: "700" },
  moodBtnDot: { position: "absolute", bottom: 4, width: 4, height: 4, borderRadius: 2 },
  editorBody: { padding: 16, gap: 14 },
  promptBubble: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 16, borderWidth: 1 },
  promptText: { flex: 1, fontSize: 13, color: "#6C63FF", fontStyle: "italic", fontWeight: "500" },
  refreshBtn: { width: 26, height: 26, borderRadius: 13, backgroundColor: "#6C63FF18", alignItems: "center", justifyContent: "center" },
  titleInput: { fontSize: 22, fontWeight: "800", paddingVertical: 12, borderBottomWidth: 0.5, letterSpacing: -0.5 },
  bodyWrapper: { borderRadius: 16, borderWidth: 0.5, padding: 14 },
  bodyInput: { fontSize: 15, lineHeight: 25, minHeight: 180 },
  bodyWordCount: { fontSize: 11, textAlign: "right", marginTop: 8, fontWeight: "500" },
  sectionLabel: { fontSize: 11, fontWeight: "800", textTransform: "uppercase", letterSpacing: 1 },
  tagGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tagChip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 22, borderWidth: 0.5 },
  tagChipText: { fontSize: 13, fontWeight: "600" },
  saveBigWrapper: { borderRadius: 24, overflow: "hidden", marginTop: 8 },
  saveBigBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 18 },
  saveBigText: { color: "#fff", fontSize: 17, fontWeight: "800", letterSpacing: -0.3 },
});
