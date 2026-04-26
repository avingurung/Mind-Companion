import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  TextInput,
  Platform,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import * as Haptics from "expo-haptics";

import { useColors } from "@/hooks/useColors";

// ─── Page meta ────────────────────────────────────────────────────────────────
const PAGE_META: Record<
  string,
  { title: string; icon: string; iconColor: string; gradientColors: [string, string] }
> = {
  privacy:  { title: "Privacy Settings",  icon: "lock",           iconColor: "#6C63FF", gradientColors: ["#6C63FF", "#9B8FFF"] },
  export:   { title: "Export My Data",    icon: "download",       iconColor: "#7C3AED", gradientColors: ["#7C3AED", "#A78BFA"] },
  security: { title: "Data & Security",   icon: "shield",         iconColor: "#8B5CF6", gradientColors: ["#4F46E5", "#7C3AED"] },
  help:     { title: "Help & FAQ",        icon: "help-circle",    iconColor: "#6C63FF", gradientColors: ["#6C63FF", "#9B8FFF"] },
  rate:     { title: "Rate MindMate",     icon: "star",           iconColor: "#F59E0B", gradientColors: ["#D97706", "#F59E0B"] },
  feedback: { title: "Send Feedback",     icon: "message-square", iconColor: "#7C3AED", gradientColors: ["#7C3AED", "#A78BFA"] },
};

// ─── Shared sub-components ────────────────────────────────────────────────────
function ToggleItem({
  icon,
  iconColor,
  label,
  subtitle,
  value,
  onChange,
  colors,
  noBorder,
}: {
  icon: string;
  iconColor: string;
  label: string;
  subtitle?: string;
  value: boolean;
  onChange: (v: boolean) => void;
  colors: ReturnType<typeof useColors>;
  noBorder?: boolean;
}) {
  return (
    <View
      style={[
        styles.row,
        !noBorder && { borderBottomWidth: 1, borderBottomColor: colors.border },
      ]}
    >
      <View style={[styles.rowIcon, { backgroundColor: iconColor + "18" }]}>
        <Feather name={icon as any} size={16} color={iconColor} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowLabel, { color: colors.foreground }]}>{label}</Text>
        {subtitle && (
          <Text style={[styles.rowSub, { color: colors.mutedForeground }]}>{subtitle}</Text>
        )}
      </View>
      <Switch
        value={value}
        onValueChange={(v) => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onChange(v);
        }}
        trackColor={{ false: "#DDD8FF", true: "#6C63FF" }}
        thumbColor="#fff"
        ios_backgroundColor="#DDD8FF"
      />
    </View>
  );
}

function InfoItem({
  icon,
  iconColor,
  label,
  value,
  colors,
  noBorder,
}: {
  icon: string;
  iconColor: string;
  label: string;
  value: string;
  colors: ReturnType<typeof useColors>;
  noBorder?: boolean;
}) {
  return (
    <View
      style={[
        styles.row,
        !noBorder && { borderBottomWidth: 1, borderBottomColor: colors.border },
      ]}
    >
      <View style={[styles.rowIcon, { backgroundColor: iconColor + "18" }]}>
        <Feather name={icon as any} size={16} color={iconColor} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowLabel, { color: colors.foreground }]}>{label}</Text>
      </View>
      <Text style={[styles.rowValue, { color: colors.mutedForeground }]}>{value}</Text>
    </View>
  );
}

// ─── Page: Privacy Settings ───────────────────────────────────────────────────
function PrivacyPage({ colors }: { colors: ReturnType<typeof useColors> }) {
  const [analytics, setAnalytics] = useState(true);
  const [crashReports, setCrashReports] = useState(true);
  const [personalisation, setPersonalisation] = useState(true);
  const [shareData, setShareData] = useState(false);

  return (
    <>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>Data Collection</Text>
        <ToggleItem icon="bar-chart-2" iconColor="#6C63FF" label="Usage Analytics" subtitle="Help improve MindMate with anonymous stats" value={analytics} onChange={setAnalytics} colors={colors} />
        <ToggleItem icon="alert-triangle" iconColor="#7C3AED" label="Crash Reports" subtitle="Automatically send error reports" value={crashReports} onChange={setCrashReports} colors={colors} />
        <ToggleItem icon="user" iconColor="#A78BFA" label="Personalisation" subtitle="Tailor content based on your activity" value={personalisation} onChange={setPersonalisation} colors={colors} noBorder />
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>Sharing</Text>
        <ToggleItem icon="share-2" iconColor="#8B5CF6" label="Share Anonymised Data" subtitle="Contribute to mental health research" value={shareData} onChange={setShareData} colors={colors} noBorder />
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>About Your Data</Text>
        <Text style={[styles.bodyText, { color: colors.mutedForeground }]}>
          All your mood entries, journal notes, and personal preferences are stored locally on your device. We never sell your data or share it without your explicit consent.
        </Text>
        <TouchableOpacity style={[styles.linkBtn, { borderColor: colors.border }]} activeOpacity={0.8}>
          <Text style={[styles.linkBtnText, { color: "#6C63FF" }]}>Read Full Privacy Policy</Text>
          <Feather name="external-link" size={14} color="#6C63FF" />
        </TouchableOpacity>
      </View>
    </>
  );
}

// ─── Page: Export My Data ─────────────────────────────────────────────────────
function ExportPage({ colors }: { colors: ReturnType<typeof useColors> }) {
  const [format, setFormat] = useState<"json" | "csv" | "pdf">("json");

  return (
    <>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>What's included</Text>
        {[
          { icon: "smile",    label: "Mood entries & energy levels" },
          { icon: "wind",     label: "Breathing session history" },
          { icon: "message-circle", label: "Chat conversations" },
          { icon: "settings", label: "Preferences & settings" },
        ].map((item, i, arr) => (
          <View key={item.label} style={[styles.row, i < arr.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
            <View style={[styles.rowIcon, { backgroundColor: "#6C63FF18" }]}>
              <Feather name={item.icon as any} size={16} color="#6C63FF" />
            </View>
            <Text style={[styles.rowLabel, { color: colors.foreground }]}>{item.label}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>Export Format</Text>
        <View style={styles.formatRow}>
          {(["json", "csv", "pdf"] as const).map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => { setFormat(f); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
              style={[
                styles.formatChip,
                {
                  backgroundColor: format === f ? "#6C63FF" : colors.secondary,
                  borderColor: format === f ? "#6C63FF" : colors.border,
                },
              ]}
              activeOpacity={0.8}
            >
              <Text style={[styles.formatText, { color: format === f ? "#fff" : colors.mutedForeground }]}>
                .{f.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <TouchableOpacity
        onPress={() => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Alert.alert("Export Started", `Your data will be exported as .${format.toUpperCase()}. This may take a moment.`);
        }}
        style={styles.primaryBtn}
        activeOpacity={0.88}
      >
        <LinearGradient colors={["#6C63FF", "#9B8FFF"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.primaryBtnGrad}>
          <Feather name="download" size={18} color="#fff" />
          <Text style={styles.primaryBtnText}>Export My Data</Text>
        </LinearGradient>
      </TouchableOpacity>
    </>
  );
}

// ─── Page: Data & Security ────────────────────────────────────────────────────
function SecurityPage({ colors }: { colors: ReturnType<typeof useColors> }) {
  const [biometric, setBiometric] = useState(false);
  const [autoLock, setAutoLock] = useState(true);

  return (
    <>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>App Lock</Text>
        <ToggleItem icon="smartphone" iconColor="#6C63FF" label="Biometric Lock" subtitle="Use Face ID or fingerprint to open the app" value={biometric} onChange={setBiometric} colors={colors} />
        <ToggleItem icon="clock" iconColor="#7C3AED" label="Auto-Lock" subtitle="Lock app when switched away" value={autoLock} onChange={setAutoLock} colors={colors} noBorder />
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>Encryption</Text>
        <InfoItem icon="lock" iconColor="#6C63FF" label="Local Storage" value="AES-256" colors={colors} />
        <InfoItem icon="wifi" iconColor="#7C3AED" label="Data in Transit" value="TLS 1.3" colors={colors} />
        <InfoItem icon="server" iconColor="#A78BFA" label="Backups" value="Encrypted" colors={colors} noBorder />
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>Danger Zone</Text>
        <Text style={[styles.bodyText, { color: colors.mutedForeground }]}>
          Deleting your account is permanent and cannot be undone. All your data will be erased immediately.
        </Text>
        <TouchableOpacity
          onPress={() => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            Alert.alert(
              "Delete Account",
              "This will permanently delete all your data. This action cannot be undone.",
              [{ text: "Cancel", style: "cancel" }, { text: "Delete", style: "destructive", onPress: () => {} }]
            );
          }}
          style={[styles.dangerBtn, { borderColor: "#FF4D4D30", backgroundColor: "#FF4D4D0D" }]}
          activeOpacity={0.85}
        >
          <Feather name="trash-2" size={16} color="#FF4D4D" />
          <Text style={styles.dangerBtnText}>Delete My Account</Text>
        </TouchableOpacity>
      </View>
    </>
  );
}

// ─── Page: Help & FAQ ─────────────────────────────────────────────────────────
const FAQ_ITEMS = [
  { q: "How do I log my mood?", a: "Tap the Home tab and press 'Check In'. Select your mood and optional energy level, then save." },
  { q: "Is my data private?", a: "Yes — all your data is stored locally on your device. Nothing leaves your phone without your permission." },
  { q: "How does AI chat work?", a: "The Chat tab connects to an AI that responds empathetically to how you're feeling, with context-aware support." },
  { q: "Can I change my reminders?", a: "Yes — go to Profile → Preferences and toggle Daily Reminders on or off." },
  { q: "What are breathing exercises?", a: "The Breathe tab offers guided box and 4-7-8 breathing techniques that reduce stress in minutes." },
  { q: "How do I reset my streak?", a: "Streaks reset automatically if you miss a day. Stay consistent for longer streaks!" },
];

function HelpPage({ colors }: { colors: ReturnType<typeof useColors> }) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  return (
    <>
      <View style={[styles.card, { backgroundColor: "#6C63FF10", borderColor: "#6C63FF20" }]}>
        <View style={styles.helpHero}>
          <Text style={styles.helpHeroEmoji}>🧠</Text>
          <Text style={[styles.helpHeroTitle, { color: colors.foreground }]}>How can we help?</Text>
          <Text style={[styles.helpHeroSub, { color: colors.mutedForeground }]}>
            Browse common questions below or send us a message.
          </Text>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>Frequently Asked Questions</Text>
        {FAQ_ITEMS.map((item, i) => (
          <View key={i} style={i < FAQ_ITEMS.length - 1 ? { borderBottomWidth: 1, borderBottomColor: colors.border } : undefined}>
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setOpenIdx(openIdx === i ? null : i);
              }}
              style={styles.faqQuestion}
              activeOpacity={0.85}
            >
              <Text style={[styles.faqQ, { color: colors.foreground, flex: 1 }]}>{item.q}</Text>
              <Feather name={openIdx === i ? "chevron-up" : "chevron-down"} size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
            {openIdx === i && (
              <Text style={[styles.faqA, { color: colors.mutedForeground }]}>{item.a}</Text>
            )}
          </View>
        ))}
      </View>

      <TouchableOpacity
        onPress={() => router.push("/settings-pages?page=feedback")}
        style={styles.primaryBtn}
        activeOpacity={0.88}
      >
        <LinearGradient colors={["#6C63FF", "#9B8FFF"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.primaryBtnGrad}>
          <Feather name="message-square" size={18} color="#fff" />
          <Text style={styles.primaryBtnText}>Contact Support</Text>
        </LinearGradient>
      </TouchableOpacity>
    </>
  );
}

// ─── Page: Rate MindMate ──────────────────────────────────────────────────────
function RatePage({ colors }: { colors: ReturnType<typeof useColors> }) {
  const [rating, setRating] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const labels = ["", "Poor", "Fair", "Good", "Great", "Amazing!"];

  return (
    <>
      <View style={[styles.card, { backgroundColor: "rgba(251,191,36,0.09)", borderColor: "#F59E0B25" }]}>
        <View style={styles.rateHero}>
          <Text style={styles.rateHeroEmoji}>⭐</Text>
          <Text style={[styles.rateHeroTitle, { color: "rgba(251,191,36,0.9)" }]}>Love MindMate?</Text>
          <Text style={[styles.rateHeroSub, { color: "rgba(251,191,36,0.65)" }]}>
            Your rating helps others find their calm. It takes just 5 seconds!
          </Text>
        </View>
      </View>

      {!submitted ? (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Tap to rate</Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((s) => (
              <TouchableOpacity
                key={s}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  setRating(s);
                }}
                activeOpacity={0.8}
              >
                <Text style={[styles.star, { color: s <= rating ? "#F59E0B" : "#D1D5DB" }]}>★</Text>
              </TouchableOpacity>
            ))}
          </View>
          {rating > 0 && (
            <Text style={[styles.ratingLabel, { color: "#F59E0B" }]}>{labels[rating]}</Text>
          )}
          <TouchableOpacity
            onPress={() => {
              if (rating === 0) return;
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              setSubmitted(true);
            }}
            style={[styles.primaryBtn, { opacity: rating === 0 ? 0.45 : 1 }]}
            activeOpacity={0.88}
          >
            <LinearGradient colors={["#F59E0B", "#FBBF24"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.primaryBtnGrad}>
              <Feather name="star" size={18} color="#fff" />
              <Text style={styles.primaryBtnText}>Submit Rating</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={[styles.card, { backgroundColor: "rgba(16,185,129,0.09)", borderColor: "#22C55E25" }]}>
          <View style={{ alignItems: "center", paddingVertical: 12 }}>
            <Text style={{ fontSize: 48, marginBottom: 12 }}>🎉</Text>
            <Text style={[styles.cardTitle, { color: "rgba(16,185,129,0.95)", textAlign: "center" }]}>Thank you!</Text>
            <Text style={[styles.bodyText, { color: "rgba(16,185,129,0.7)", textAlign: "center" }]}>
              Your {rating}-star rating means the world to us. We'll keep making MindMate better for you.
            </Text>
          </View>
        </View>
      )}
    </>
  );
}

// ─── Page: Send Feedback ──────────────────────────────────────────────────────
function FeedbackPage({ colors }: { colors: ReturnType<typeof useColors> }) {
  const [category, setCategory] = useState("general");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const categories = [
    { id: "general",   label: "General",   icon: "message-circle" },
    { id: "bug",       label: "Bug",        icon: "alert-circle" },
    { id: "feature",   label: "Feature",    icon: "zap" },
    { id: "praise",    label: "Praise",     icon: "heart" },
  ];

  return submitted ? (
    <View style={[styles.card, { backgroundColor: "#F0FDF4", borderColor: "#22C55E25" }]}>
      <View style={{ alignItems: "center", paddingVertical: 20 }}>
        <Text style={{ fontSize: 52, marginBottom: 12 }}>💜</Text>
        <Text style={[styles.cardTitle, { color: "#166534", textAlign: "center" }]}>Feedback received!</Text>
        <Text style={[styles.bodyText, { color: "#15803D", textAlign: "center" }]}>
          Thank you for helping us make MindMate better. We read every message.
        </Text>
      </View>
    </View>
  ) : (
    <>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>Category</Text>
        <View style={styles.categoryGrid}>
          {categories.map((c) => (
            <TouchableOpacity
              key={c.id}
              onPress={() => { setCategory(c.id); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
              style={[
                styles.categoryChip,
                {
                  backgroundColor: category === c.id ? "#6C63FF" : colors.secondary,
                  borderColor: category === c.id ? "#6C63FF" : colors.border,
                },
              ]}
              activeOpacity={0.8}
            >
              <Feather name={c.icon as any} size={14} color={category === c.id ? "#fff" : colors.mutedForeground} />
              <Text style={[styles.categoryText, { color: category === c.id ? "#fff" : colors.mutedForeground }]}>
                {c.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>Your message</Text>
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="Tell us what's on your mind..."
          placeholderTextColor={colors.mutedForeground}
          multiline
          numberOfLines={5}
          style={[
            styles.textArea,
            {
              color: colors.foreground,
              backgroundColor: colors.background,
              borderColor: colors.border,
            },
          ]}
          textAlignVertical="top"
        />
      </View>

      <TouchableOpacity
        onPress={() => {
          if (!message.trim()) return;
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setSubmitted(true);
        }}
        style={[styles.primaryBtn, { opacity: message.trim() ? 1 : 0.45 }]}
        activeOpacity={0.88}
      >
        <LinearGradient colors={["#6C63FF", "#9B8FFF"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.primaryBtnGrad}>
          <Feather name="send" size={18} color="#fff" />
          <Text style={styles.primaryBtnText}>Send Feedback</Text>
        </LinearGradient>
      </TouchableOpacity>
    </>
  );
}

// ─── Root screen ──────────────────────────────────────────────────────────────
export default function SettingsPagesScreen() {
  const { page } = useLocalSearchParams<{ page: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;
  const meta = PAGE_META[page ?? "help"] ?? PAGE_META.help;

  const renderPage = () => {
    switch (page) {
      case "privacy":  return <PrivacyPage  colors={colors} />;
      case "export":   return <ExportPage   colors={colors} />;
      case "security": return <SecurityPage colors={colors} />;
      case "help":     return <HelpPage     colors={colors} />;
      case "rate":     return <RatePage     colors={colors} />;
      case "feedback": return <FeedbackPage colors={colors} />;
      default:         return <HelpPage     colors={colors} />;
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={meta.gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: topPadding + 8 }]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          activeOpacity={0.8}
        >
          <Feather name="arrow-left" size={20} color="#fff" />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <View style={[styles.headerIcon, { backgroundColor: "rgba(255,255,255,0.22)" }]}>
            <Feather name={meta.icon as any} size={22} color="#fff" />
          </View>
          <Text style={styles.headerTitle}>{meta.title}</Text>
        </View>

        <View style={{ width: 40 }} />
      </LinearGradient>

      {/* Content */}
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: bottomPadding + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {renderPage()}
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  headerCenter: {
    alignItems: "center",
    gap: 8,
  },
  headerIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  content: {
    padding: 16,
    gap: 12,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 4,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.7,
    marginBottom: 8,
    color: "#9B92C4",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
  },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: "500",
  },
  rowSub: {
    fontSize: 12,
    marginTop: 1,
  },
  rowValue: {
    fontSize: 13,
    fontWeight: "600",
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 22,
  },
  linkBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignSelf: "flex-start",
    marginTop: 8,
  },
  linkBtnText: {
    fontSize: 14,
    fontWeight: "600",
  },
  primaryBtn: {
    borderRadius: 18,
    overflow: "hidden",
  },
  primaryBtnGrad: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  primaryBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  formatRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  formatChip: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
  },
  formatText: {
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  dangerBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 13,
    paddingHorizontal: 20,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 10,
  },
  dangerBtnText: {
    color: "#FF4D4D",
    fontSize: 15,
    fontWeight: "600",
  },
  helpHero: {
    alignItems: "center",
    paddingVertical: 8,
    gap: 6,
  },
  helpHeroEmoji: {
    fontSize: 44,
    marginBottom: 4,
  },
  helpHeroTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  helpHeroSub: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  faqQuestion: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    gap: 10,
  },
  faqQ: {
    fontSize: 15,
    fontWeight: "500",
  },
  faqA: {
    fontSize: 14,
    lineHeight: 22,
    paddingBottom: 12,
  },
  rateHero: {
    alignItems: "center",
    paddingVertical: 8,
    gap: 6,
  },
  rateHeroEmoji: {
    fontSize: 44,
    marginBottom: 4,
  },
  rateHeroTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  rateHeroSub: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  starsRow: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    paddingVertical: 16,
  },
  star: {
    fontSize: 44,
  },
  ratingLabel: {
    textAlign: "center",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 6,
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 14,
    borderWidth: 1,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: "600",
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    fontSize: 15,
    lineHeight: 22,
    minHeight: 130,
    marginTop: 6,
  },
});
