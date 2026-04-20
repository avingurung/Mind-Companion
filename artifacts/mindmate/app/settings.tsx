import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Switch,
  TextInput,
  Alert,
  Dimensions,
  Linking,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  FadeInDown,
  FadeInRight,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { useMoodStore } from "@/context/MoodContext";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// ─── Shared header ────────────────────────────────────────────────────────────
function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  const insets = useSafeAreaInsets();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  return (
    <LinearGradient
      colors={["#3B35B0", "#6C63FF", "#9B8FFF"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.header, { paddingTop: topPadding + 12 }]}
    >
      <View style={styles.headerDecor} />
      <TouchableOpacity
        onPress={() => router.back()}
        style={styles.backBtn}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        <Feather name="arrow-left" size={20} color="#fff" />
      </TouchableOpacity>
      <View style={styles.headerText}>
        <Text style={styles.headerTitle}>{title}</Text>
        {subtitle && <Text style={styles.headerSubtitle}>{subtitle}</Text>}
      </View>
    </LinearGradient>
  );
}

// ─── Section card ─────────────────────────────────────────────────────────────
function SectionCard({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  const colors = useColors();
  return (
    <Animated.View
      entering={FadeInDown.delay(delay).springify()}
      style={[
        styles.sectionCard,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      {children}
    </Animated.View>
  );
}

// ─── Setting row ──────────────────────────────────────────────────────────────
function SettingToggle({
  icon,
  iconColor,
  label,
  subtitle,
  value,
  onChange,
  noBorder,
}: {
  icon: string;
  iconColor: string;
  label: string;
  subtitle?: string;
  value: boolean;
  onChange: (v: boolean) => void;
  noBorder?: boolean;
}) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.settingRow,
        !noBorder && {
          borderBottomWidth: 0.5,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <LinearGradient
        colors={[iconColor + "25", iconColor + "10"]}
        style={styles.settingIcon}
      >
        <Feather name={icon as any} size={15} color={iconColor} />
      </LinearGradient>
      <View style={{ flex: 1 }}>
        <Text style={[styles.settingLabel, { color: colors.foreground }]}>
          {label}
        </Text>
        {subtitle && (
          <Text style={[styles.settingHint, { color: colors.mutedForeground }]}>
            {subtitle}
          </Text>
        )}
      </View>
      <Switch
        value={value}
        onValueChange={(v) => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onChange(v);
        }}
        trackColor={{ false: "#E8E4FF", true: "#6C63FF" }}
        thumbColor="#fff"
        ios_backgroundColor="#E8E4FF"
      />
    </View>
  );
}

// ─── Info row ─────────────────────────────────────────────────────────────────
function InfoRow({
  label,
  value,
  noBorder,
}: {
  label: string;
  value: string;
  noBorder?: boolean;
}) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.infoRow,
        !noBorder && {
          borderBottomWidth: 0.5,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>
        {label}
      </Text>
      <Text style={[styles.infoValue, { color: colors.foreground }]}>
        {value}
      </Text>
    </View>
  );
}

// ─── 1. PRIVACY SETTINGS ─────────────────────────────────────────────────────
function PrivacySettingsPage() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [analytics, setAnalytics] = useState(true);
  const [personalized, setPersonalized] = useState(true);
  const [shareData, setShareData] = useState(false);
  const [crashReports, setCrashReports] = useState(true);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <PageHeader
        title="Privacy Settings"
        subtitle="Control how your data is used"
      />
      <ScrollView
        contentContainerStyle={[
          styles.body,
          { paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          entering={FadeInDown.delay(0).springify()}
          style={styles.infoCard}
        >
          <Feather name="shield" size={20} color="#6C63FF" />
          <Text style={styles.infoCardText}>
            Your mental health data is private by default. We never sell your
            personal information to third parties.
          </Text>
        </Animated.View>

        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
          Data Collection
        </Text>
        <SectionCard delay={80}>
          <SettingToggle
            icon="bar-chart-2"
            iconColor="#6C63FF"
            label="Analytics"
            subtitle="Help us improve the app with usage data"
            value={analytics}
            onChange={setAnalytics}
          />
          <SettingToggle
            icon="target"
            iconColor="#7C3AED"
            label="Personalization"
            subtitle="Use your data to personalize your experience"
            value={personalized}
            onChange={setPersonalized}
          />
          <SettingToggle
            icon="share-2"
            iconColor="#A78BFA"
            label="Share anonymized data"
            subtitle="Contribute to mental health research"
            value={shareData}
            onChange={setShareData}
          />
          <SettingToggle
            icon="alert-circle"
            iconColor="#8B5CF6"
            label="Crash reports"
            subtitle="Send crash reports to improve stability"
            value={crashReports}
            onChange={setCrashReports}
            noBorder
          />
        </SectionCard>

        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
          Your Rights
        </Text>
        <SectionCard delay={160}>
          {[
            {
              icon: "eye",
              color: "#6C63FF",
              label: "View my data",
              sub: "See all data we have about you",
            },
            {
              icon: "download",
              color: "#7C3AED",
              label: "Download my data",
              sub: "Get a copy of your information",
            },
            {
              icon: "trash-2",
              color: "#EF4444",
              label: "Delete my account",
              sub: "Permanently remove all your data",
            },
          ].map((item, i, arr) => (
            <TouchableOpacity
              key={item.label}
              style={[
                styles.settingRow,
                i !== arr.length - 1 && {
                  borderBottomWidth: 0.5,
                  borderBottomColor: colors.border,
                },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                if (item.label === "Delete my account") {
                  Alert.alert(
                    "Delete Account",
                    "This will permanently delete all your data. This cannot be undone.",
                    [
                      { text: "Cancel", style: "cancel" },
                      {
                        text: "Delete",
                        style: "destructive",
                        onPress: () => {},
                      },
                    ],
                  );
                }
              }}
            >
              <LinearGradient
                colors={[item.color + "25", item.color + "10"]}
                style={styles.settingIcon}
              >
                <Feather name={item.icon as any} size={15} color={item.color} />
              </LinearGradient>
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.settingLabel,
                    {
                      color:
                        item.label === "Delete my account"
                          ? "#EF4444"
                          : colors.foreground,
                    },
                  ]}
                >
                  {item.label}
                </Text>
                <Text
                  style={[
                    styles.settingHint,
                    { color: colors.mutedForeground },
                  ]}
                >
                  {item.sub}
                </Text>
              </View>
              <Feather
                name="chevron-right"
                size={15}
                color={colors.mutedForeground}
              />
            </TouchableOpacity>
          ))}
        </SectionCard>

        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
          Legal
        </Text>
        <SectionCard delay={240}>
          {[
            { label: "Privacy Policy", icon: "file-text" },
            { label: "Terms of Service", icon: "book-open" },
            { label: "Cookie Policy", icon: "info" },
          ].map((item, i, arr) => (
            <TouchableOpacity
              key={item.label}
              style={[
                styles.settingRow,
                i !== arr.length - 1 && {
                  borderBottomWidth: 0.5,
                  borderBottomColor: colors.border,
                },
              ]}
              onPress={() =>
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
              }
            >
              <LinearGradient
                colors={["#6C63FF25", "#6C63FF10"]}
                style={styles.settingIcon}
              >
                <Feather name={item.icon as any} size={15} color="#6C63FF" />
              </LinearGradient>
              <Text
                style={[
                  styles.settingLabel,
                  { color: colors.foreground, flex: 1 },
                ]}
              >
                {item.label}
              </Text>
              <Feather
                name="chevron-right"
                size={15}
                color={colors.mutedForeground}
              />
            </TouchableOpacity>
          ))}
        </SectionCard>
      </ScrollView>
    </View>
  );
}

// ─── 2. EXPORT MY DATA ───────────────────────────────────────────────────────
function ExportMyDataPage() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { history } = useMoodStore();
  const [exporting, setExporting] = useState(false);
  const [exported, setExported] = useState(false);

  const handleExport = (format: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setExporting(true);
    setTimeout(() => {
      setExporting(false);
      setExported(true);
      Alert.alert(
        "Export Ready!",
        `Your data has been prepared as ${format}. In a real app this would download to your device.`,
        [{ text: "OK" }],
      );
    }, 1500);
  };

  const totalEntries = history.length;
  const firstEntry =
    history.length > 0
      ? new Date(history[0].date).toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        })
      : "No entries yet";
  const lastEntry =
    history.length > 0
      ? new Date(history[history.length - 1].date).toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        })
      : "No entries yet";

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <PageHeader title="Export My Data" subtitle="Download all your entries" />
      <ScrollView
        contentContainerStyle={[
          styles.body,
          { paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          entering={FadeInDown.delay(0).springify()}
          style={styles.infoCard}
        >
          <Feather name="download" size={20} color="#6C63FF" />
          <Text style={styles.infoCardText}>
            Export all your mood entries, notes, and journal data in your
            preferred format.
          </Text>
        </Animated.View>

        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
          Your Data Summary
        </Text>
        <SectionCard delay={80}>
          <InfoRow label="Total entries" value={String(totalEntries)} />
          <InfoRow label="First entry" value={firstEntry} />
          <InfoRow label="Last entry" value={lastEntry} />
          <InfoRow label="Account created" value="February 2026" noBorder />
        </SectionCard>

        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
          Export Format
        </Text>
        {[
          {
            format: "JSON",
            icon: "code",
            desc: "Machine-readable format, great for developers",
            color: "#6C63FF",
          },
          {
            format: "CSV",
            icon: "grid",
            desc: "Open in Excel or Google Sheets",
            color: "#7C3AED",
          },
          {
            format: "PDF",
            icon: "file-text",
            desc: "Formatted report, easy to read and share",
            color: "#A78BFA",
          },
        ].map((item, i) => (
          <Animated.View
            key={item.format}
            entering={FadeInDown.delay(160 + i * 60).springify()}
          >
            <TouchableOpacity
              style={[
                styles.exportCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
              onPress={() => handleExport(item.format)}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={[item.color + "25", item.color + "10"]}
                style={styles.exportIcon}
              >
                <Feather name={item.icon as any} size={22} color={item.color} />
              </LinearGradient>
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.exportFormat, { color: colors.foreground }]}
                >
                  {item.format}
                </Text>
                <Text
                  style={[styles.exportDesc, { color: colors.mutedForeground }]}
                >
                  {item.desc}
                </Text>
              </View>
              <LinearGradient
                colors={[item.color, item.color + "CC"]}
                style={styles.exportBtn}
              >
                {exporting ? (
                  <Feather name="loader" size={14} color="#fff" />
                ) : (
                  <Feather name="download" size={14} color="#fff" />
                )}
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        ))}

        {exported && (
          <Animated.View
            entering={FadeInDown.springify()}
            style={styles.successCard}
          >
            <Feather name="check-circle" size={20} color="#22C55E" />
            <Text style={styles.successText}>
              Export prepared successfully!
            </Text>
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}

// ─── 3. DATA & SECURITY ──────────────────────────────────────────────────────
function DataSecurityPage() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [biometric, setBiometric] = useState(false);
  const [twoFactor, setTwoFactor] = useState(false);
  const [autoLock, setAutoLock] = useState(true);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <PageHeader
        title="Data & Security"
        subtitle="How we protect your information"
      />
      <ScrollView
        contentContainerStyle={[
          styles.body,
          { paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Security score card */}
        <Animated.View entering={FadeInDown.delay(0).springify()}>
          <LinearGradient
            colors={["#1A1040", "#2D1B69"]}
            style={styles.securityScoreCard}
          >
            <View style={styles.scoreLeft}>
              <Text style={styles.scoreTitle}>Security Score</Text>
              <Text style={styles.scoreValue}>Good</Text>
              <Text style={styles.scoreHint}>
                Enable 2FA to reach Excellent
              </Text>
            </View>
            <View style={styles.scoreCircle}>
              <Text style={styles.scoreEmoji}>🔐</Text>
              <Text style={styles.scoreNum}>72</Text>
              <Text style={styles.scoreMax}>/100</Text>
            </View>
          </LinearGradient>
        </Animated.View>

        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
          Authentication
        </Text>
        <SectionCard delay={120}>
          <SettingToggle
            icon="smartphone"
            iconColor="#6C63FF"
            label="Biometric Login"
            subtitle="Use Face ID or fingerprint to unlock"
            value={biometric}
            onChange={setBiometric}
          />
          <SettingToggle
            icon="shield"
            iconColor="#7C3AED"
            label="Two-Factor Auth"
            subtitle="Extra layer of security for your account"
            value={twoFactor}
            onChange={setTwoFactor}
          />
          <SettingToggle
            icon="lock"
            iconColor="#A78BFA"
            label="Auto-lock"
            subtitle="Lock app after 5 minutes of inactivity"
            value={autoLock}
            onChange={setAutoLock}
            noBorder
          />
        </SectionCard>

        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
          How We Protect You
        </Text>
        <SectionCard delay={200}>
          {[
            {
              icon: "lock",
              color: "#6C63FF",
              title: "End-to-end encryption",
              desc: "Your data is encrypted in transit and at rest",
            },
            {
              icon: "server",
              color: "#7C3AED",
              title: "Secure servers",
              desc: "Data stored on SOC 2 certified infrastructure",
            },
            {
              icon: "eye-off",
              color: "#A78BFA",
              title: "Zero-knowledge design",
              desc: "We cannot read your private journal entries",
            },
            {
              icon: "refresh-cw",
              color: "#8B5CF6",
              title: "Regular security audits",
              desc: "Independent security experts test our systems",
            },
          ].map((item, i, arr) => (
            <View
              key={item.title}
              style={[
                styles.securityRow,
                i !== arr.length - 1 && {
                  borderBottomWidth: 0.5,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <LinearGradient
                colors={[item.color + "25", item.color + "10"]}
                style={styles.settingIcon}
              >
                <Feather name={item.icon as any} size={15} color={item.color} />
              </LinearGradient>
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.settingLabel, { color: colors.foreground }]}
                >
                  {item.title}
                </Text>
                <Text
                  style={[
                    styles.settingHint,
                    { color: colors.mutedForeground },
                  ]}
                >
                  {item.desc}
                </Text>
              </View>
              <Feather name="check-circle" size={16} color="#22C55E" />
            </View>
          ))}
        </SectionCard>

        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
          Account Activity
        </Text>
        <SectionCard delay={280}>
          <InfoRow label="Last login" value="Today, 5:42 PM" />
          <InfoRow label="Device" value="iPhone 15 Pro" />
          <InfoRow label="Location" value="Kathmandu, NP" />
          <InfoRow label="App version" value="1.0.0" noBorder />
        </SectionCard>
      </ScrollView>
    </View>
  );
}

// ─── 4. HELP & FAQ ───────────────────────────────────────────────────────────
function HelpFAQPage() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const FAQS = [
    {
      q: "How does the mood check-in work?",
      a: "Every day you can tap one of the 5 emoji moods on the home screen. You can also add notes, energy levels, and tags. Your mood is saved and shown in your weekly chart.",
    },
    {
      q: "Is my data private?",
      a: "Absolutely. Your mental health data is encrypted and stored securely. We never sell your data to third parties. You can export or delete your data at any time.",
    },
    {
      q: "How does the AI chat work?",
      a: "MindMate AI uses advanced language models to provide supportive, empathetic responses. It's not a replacement for professional therapy but a helpful companion for daily check-ins.",
    },
    {
      q: "What is a streak?",
      a: "A streak counts how many consecutive days you've checked in. Streaks help build the habit of daily mental wellness check-ins. Missing a day resets your streak.",
    },
    {
      q: "How do I upgrade to Pro?",
      a: "Go to your Profile tab and tap the 'Upgrade to Pro' card. Pro costs $4.99/month and unlocks AI coaching, unlimited history, advanced analytics, and the sleep tracker.",
    },
    {
      q: "Can I use MindMate offline?",
      a: "Basic features like viewing past entries work offline. The AI chat and real-time insights require an internet connection.",
    },
    {
      q: "How do I delete my account?",
      a: "Go to Privacy Settings → Your Rights → Delete my account. This permanently removes all your data and cannot be undone.",
    },
    {
      q: "What breathing techniques are available?",
      a: "We offer three techniques: 4-7-8 Breathing (for sleep and relaxation), Box Breathing (for focus and stress), and Deep Calm (for general anxiety relief).",
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <PageHeader title="Help & FAQ" subtitle="Answers to common questions" />
      <ScrollView
        contentContainerStyle={[
          styles.body,
          { paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Search bar */}
        <Animated.View
          entering={FadeInDown.delay(0).springify()}
          style={[
            styles.searchBar,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            placeholder="Search FAQs..."
            placeholderTextColor={colors.mutedForeground}
            style={[styles.searchInput, { color: colors.foreground }]}
          />
        </Animated.View>

        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
          Frequently Asked Questions
        </Text>

        {FAQS.map((faq, i) => (
          <Animated.View
            key={i}
            entering={FadeInDown.delay(80 + i * 40).springify()}
          >
            <TouchableOpacity
              style={[
                styles.faqCard,
                {
                  backgroundColor: colors.card,
                  borderColor: openIdx === i ? "#6C63FF40" : colors.border,
                },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setOpenIdx(openIdx === i ? null : i);
              }}
              activeOpacity={0.85}
            >
              <View style={styles.faqTop}>
                <Text
                  style={[styles.faqQ, { color: colors.foreground, flex: 1 }]}
                >
                  {faq.q}
                </Text>
                <View
                  style={[
                    styles.faqChevron,
                    {
                      backgroundColor:
                        openIdx === i ? "#6C63FF18" : colors.background,
                    },
                  ]}
                >
                  <Feather
                    name={openIdx === i ? "chevron-up" : "chevron-down"}
                    size={15}
                    color={openIdx === i ? "#6C63FF" : colors.mutedForeground}
                  />
                </View>
              </View>
              {openIdx === i && (
                <Text style={[styles.faqA, { color: colors.mutedForeground }]}>
                  {faq.a}
                </Text>
              )}
            </TouchableOpacity>
          </Animated.View>
        ))}

        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
          Still need help?
        </Text>
        <Animated.View entering={FadeInDown.delay(400).springify()}>
          <TouchableOpacity
            style={[
              styles.contactCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            onPress={() =>
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
            }
          >
            <LinearGradient
              colors={["#6C63FF25", "#6C63FF10"]}
              style={styles.contactIcon}
            >
              <Feather name="mail" size={20} color="#6C63FF" />
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={[styles.settingLabel, { color: colors.foreground }]}>
                Contact Support
              </Text>
              <Text
                style={[styles.settingHint, { color: colors.mutedForeground }]}
              >
                support@mindmate.app
              </Text>
            </View>
            <Feather
              name="chevron-right"
              size={15}
              color={colors.mutedForeground}
            />
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

// ─── 5. RATE MINDMATE ────────────────────────────────────────────────────────
function RateMindMatePage() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [review, setReview] = useState("");

  const ratingLabels = ["", "Poor", "Fair", "Good", "Great", "Amazing!"];
  const ratingColors = [
    "",
    "#EF4444",
    "#F59E0B",
    "#A78BFA",
    "#7C3AED",
    "#6C63FF",
  ];

  const handleSubmit = () => {
    if (rating === 0) {
      Alert.alert("Please select a rating", "Tap a star to rate MindMate.");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <PageHeader title="Rate MindMate" />
        <View style={styles.thankYouContainer}>
          <Animated.View
            entering={FadeInDown.springify()}
            style={{ alignItems: "center" }}
          >
            <LinearGradient
              colors={["#6C63FF", "#A78BFA"]}
              style={styles.thankYouCircle}
            >
              <Text style={{ fontSize: 48 }}>🌟</Text>
            </LinearGradient>
            <Text style={[styles.thankYouTitle, { color: colors.foreground }]}>
              Thank you!
            </Text>
            <Text
              style={[styles.thankYouSub, { color: colors.mutedForeground }]}
            >
              Your {rating}-star review means the world to us. It helps other
              people find MindMate and improve their mental wellness.
            </Text>
            <TouchableOpacity
              style={styles.doneBtn}
              onPress={() => router.back()}
            >
              <LinearGradient
                colors={["#6C63FF", "#8B5CF6"]}
                style={styles.doneBtnGrad}
              >
                <Text style={styles.doneBtnText}>Back to Profile</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <PageHeader title="Rate MindMate" subtitle="Share your experience" />
      <ScrollView
        contentContainerStyle={[
          styles.body,
          { paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* App card */}
        <Animated.View entering={FadeInDown.delay(0).springify()}>
          <LinearGradient
            colors={["#6C63FF", "#9B8FFF"]}
            style={styles.appCard}
          >
            <View style={styles.appCardDecor} />
            <Text style={{ fontSize: 48 }}>💜</Text>
            <Text style={styles.appCardName}>MindMate</Text>
            <Text style={styles.appCardTagline}>
              Your mental wellness companion
            </Text>
            <View style={styles.currentRatingRow}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Feather
                  key={s}
                  name="star"
                  size={14}
                  color={s <= 4 ? "#FFD700" : "rgba(255,255,255,0.4)"}
                />
              ))}
              <Text style={styles.currentRatingText}>4.8 · 2.4K ratings</Text>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Star rating */}
        <Animated.View
          entering={FadeInDown.delay(80).springify()}
          style={[
            styles.ratingCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.ratingPrompt, { color: colors.foreground }]}>
            How would you rate MindMate?
          </Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((s) => {
              const active = s <= (hovered || rating);
              const scale = useSharedValue(1);
              const style = useAnimatedStyle(() => ({
                transform: [{ scale: scale.value }],
              }));
              return (
                <Animated.View key={s} style={style}>
                  <TouchableOpacity
                    onPressIn={() => {
                      scale.value = withSpring(1.3, { damping: 8 });
                      setHovered(s);
                    }}
                    onPressOut={() => {
                      scale.value = withSpring(1, { damping: 12 });
                    }}
                    onPress={() => {
                      setRating(s);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    }}
                  >
                    <Feather
                      name="star"
                      size={44}
                      color={active ? "#FFD700" : colors.border}
                    />
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </View>
          {rating > 0 && (
            <Animated.View entering={FadeInDown.springify()}>
              <Text
                style={[styles.ratingLabel, { color: ratingColors[rating] }]}
              >
                {ratingLabels[rating]}
              </Text>
            </Animated.View>
          )}
        </Animated.View>

        {/* Written review */}
        <Animated.View
          entering={FadeInDown.delay(160).springify()}
          style={[
            styles.reviewCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.reviewTitle, { color: colors.foreground }]}>
            Write a review (optional)
          </Text>
          <TextInput
            style={[
              styles.reviewInput,
              { color: colors.foreground, borderColor: colors.border },
            ]}
            placeholder="Tell others what you think about MindMate..."
            placeholderTextColor={colors.mutedForeground}
            value={review}
            onChangeText={setReview}
            multiline
            maxLength={500}
          />
          <Text style={[styles.reviewCount, { color: colors.mutedForeground }]}>
            {review.length}/500
          </Text>
        </Animated.View>

        {/* Submit */}
        <Animated.View entering={FadeInDown.delay(240).springify()}>
          <TouchableOpacity
            onPress={handleSubmit}
            activeOpacity={0.88}
            style={styles.submitBtnWrapper}
          >
            <LinearGradient
              colors={["#6C63FF", "#8B5CF6"]}
              style={styles.submitBtn}
            >
              <Feather name="star" size={18} color="#fff" />
              <Text style={styles.submitBtnText}>Submit Review</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

// ─── 6. SEND FEEDBACK ────────────────────────────────────────────────────────
function SendFeedbackPage() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [category, setCategory] = useState("");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const CATEGORIES = [
    { label: "Bug Report", emoji: "🐛", color: "#EF4444" },
    { label: "Feature Request", emoji: "💡", color: "#F59E0B" },
    { label: "General Feedback", emoji: "💬", color: "#6C63FF" },
    { label: "Content Issue", emoji: "📝", color: "#7C3AED" },
  ];

  const handleSubmit = () => {
    if (!category) {
      Alert.alert("Select a category", "Please choose a feedback category.");
      return;
    }
    if (!message.trim()) {
      Alert.alert("Add a message", "Please describe your feedback.");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <PageHeader title="Send Feedback" />
        <View style={styles.thankYouContainer}>
          <Animated.View
            entering={FadeInDown.springify()}
            style={{ alignItems: "center" }}
          >
            <LinearGradient
              colors={["#6C63FF", "#A78BFA"]}
              style={styles.thankYouCircle}
            >
              <Text style={{ fontSize: 48 }}>🙏</Text>
            </LinearGradient>
            <Text style={[styles.thankYouTitle, { color: colors.foreground }]}>
              Feedback received!
            </Text>
            <Text
              style={[styles.thankYouSub, { color: colors.mutedForeground }]}
            >
              Thank you for helping us improve MindMate. We read every piece of
              feedback and use it to make the app better.
            </Text>
            <TouchableOpacity
              style={styles.doneBtn}
              onPress={() => router.back()}
            >
              <LinearGradient
                colors={["#6C63FF", "#8B5CF6"]}
                style={styles.doneBtnGrad}
              >
                <Text style={styles.doneBtnText}>Back to Profile</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <PageHeader title="Send Feedback" subtitle="Help us improve MindMate" />
      <ScrollView
        contentContainerStyle={[
          styles.body,
          { paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          entering={FadeInDown.delay(0).springify()}
          style={styles.infoCard}
        >
          <Feather name="message-circle" size={20} color="#6C63FF" />
          <Text style={styles.infoCardText}>
            We read every piece of feedback. Your input directly shapes how
            MindMate improves.
          </Text>
        </Animated.View>

        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
          Category
        </Text>
        <View style={styles.categoryGrid}>
          {CATEGORIES.map((cat, i) => (
            <Animated.View
              key={cat.label}
              entering={FadeInDown.delay(80 + i * 50).springify()}
              style={{ width: "48%" }}
            >
              <TouchableOpacity
                style={[
                  styles.categoryCard,
                  {
                    backgroundColor:
                      category === cat.label ? cat.color + "20" : colors.card,
                    borderColor:
                      category === cat.label ? cat.color : colors.border,
                    borderWidth: category === cat.label ? 2 : 0.5,
                  },
                ]}
                onPress={() => {
                  setCategory(cat.label);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                activeOpacity={0.85}
              >
                <Text style={{ fontSize: 28, marginBottom: 6 }}>
                  {cat.emoji}
                </Text>
                <Text
                  style={[
                    styles.categoryLabel,
                    {
                      color:
                        category === cat.label ? cat.color : colors.foreground,
                    },
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
          Your Feedback
        </Text>
        <Animated.View
          entering={FadeInDown.delay(280).springify()}
          style={[
            styles.feedbackInputCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <TextInput
            style={[styles.feedbackInput, { color: colors.foreground }]}
            placeholder="Describe your feedback in detail..."
            placeholderTextColor={colors.mutedForeground}
            value={message}
            onChangeText={setMessage}
            multiline
            maxLength={1000}
            textAlignVertical="top"
          />
          <Text style={[styles.reviewCount, { color: colors.mutedForeground }]}>
            {message.length}/1000
          </Text>
        </Animated.View>

        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
          Email (optional)
        </Text>
        <Animated.View
          entering={FadeInDown.delay(340).springify()}
          style={[
            styles.emailInput,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Feather name="mail" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.emailTextInput, { color: colors.foreground }]}
            placeholder="your@email.com (for follow-up)"
            placeholderTextColor={colors.mutedForeground}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(400).springify()}>
          <TouchableOpacity
            onPress={handleSubmit}
            activeOpacity={0.88}
            style={styles.submitBtnWrapper}
          >
            <LinearGradient
              colors={["#6C63FF", "#8B5CF6"]}
              style={styles.submitBtn}
            >
              <Feather name="send" size={18} color="#fff" />
              <Text style={styles.submitBtnText}>Send Feedback</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

// ─── Router ───────────────────────────────────────────────────────────────────
export default function SettingsPage() {
  const { page } = useLocalSearchParams<{ page: string }>();

  switch (page) {
    case "privacy":
      return <PrivacySettingsPage />;
    case "export":
      return <ExportMyDataPage />;
    case "security":
      return <DataSecurityPage />;
    case "help":
      return <HelpFAQPage />;
    case "rate":
      return <RateMindMatePage />;
    case "feedback":
      return <SendFeedbackPage />;
    default:
      return <HelpFAQPage />;
  }
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    overflow: "hidden",
  },
  headerDecor: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "rgba(255,255,255,0.06)",
    top: -50,
    right: -30,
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
    marginBottom: 12,
  },
  headerText: { gap: 4 },
  headerTitle: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  headerSubtitle: { color: "rgba(255,255,255,0.72)", fontSize: 14 },
  body: { paddingHorizontal: 20, paddingTop: 20, gap: 0 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginTop: 20,
    marginBottom: 10,
  },
  sectionCard: {
    borderRadius: 20,
    borderWidth: 0.5,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    gap: 12,
  },
  securityRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    gap: 12,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  settingLabel: { fontSize: 15, fontWeight: "600", letterSpacing: -0.2 },
  settingHint: { fontSize: 12, marginTop: 1 },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 13,
  },
  infoLabel: { fontSize: 14 },
  infoValue: { fontSize: 14, fontWeight: "600" },
  infoCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: "#6C63FF12",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#6C63FF25",
    marginBottom: 4,
  },
  infoCardText: {
    flex: 1,
    fontSize: 14,
    color: "#6C63FF",
    lineHeight: 21,
    fontWeight: "500",
  },
  exportCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: 18,
    borderWidth: 0.5,
    marginBottom: 10,
  },
  exportIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  exportFormat: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: -0.2,
    marginBottom: 2,
  },
  exportDesc: { fontSize: 12 },
  exportBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  successCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#22C55E12",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#22C55E25",
    marginTop: 8,
  },
  successText: { fontSize: 14, color: "#22C55E", fontWeight: "600" },
  securityScoreCard: {
    borderRadius: 22,
    padding: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
    borderWidth: 1,
    borderColor: "rgba(108,99,255,0.3)",
  },
  scoreLeft: { gap: 4 },
  scoreTitle: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 13,
    fontWeight: "600",
  },
  scoreValue: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  scoreHint: { color: "rgba(255,255,255,0.5)", fontSize: 12, maxWidth: 160 },
  scoreCircle: { alignItems: "center", gap: 2 },
  scoreEmoji: { fontSize: 32 },
  scoreNum: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -1,
  },
  scoreMax: { color: "rgba(255,255,255,0.5)", fontSize: 12 },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 0.5,
    marginBottom: 4,
  },
  searchInput: { flex: 1, fontSize: 15 },
  faqCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 8,
  },
  faqTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  faqQ: { fontSize: 15, fontWeight: "600", letterSpacing: -0.2 },
  faqChevron: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  faqA: {
    fontSize: 14,
    lineHeight: 22,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 0.5,
    borderTopColor: "#EDE9FF",
  },
  contactCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: 18,
    borderWidth: 0.5,
  },
  contactIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  appCard: {
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    gap: 6,
    marginBottom: 16,
    overflow: "hidden",
  },
  appCardDecor: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(255,255,255,0.06)",
    top: -40,
    right: -30,
  },
  appCardName: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  appCardTagline: { color: "rgba(255,255,255,0.7)", fontSize: 14 },
  currentRatingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  currentRatingText: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 13,
    fontWeight: "600",
  },
  ratingCard: {
    borderRadius: 22,
    borderWidth: 0.5,
    padding: 24,
    alignItems: "center",
    gap: 16,
    marginBottom: 12,
  },
  ratingPrompt: {
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: -0.3,
    textAlign: "center",
  },
  starsRow: { flexDirection: "row", gap: 8 },
  ratingLabel: { fontSize: 20, fontWeight: "800", letterSpacing: -0.3 },
  reviewCard: {
    borderRadius: 20,
    borderWidth: 0.5,
    padding: 16,
    gap: 10,
    marginBottom: 12,
  },
  reviewTitle: { fontSize: 15, fontWeight: "700" },
  reviewInput: {
    borderWidth: 0.5,
    borderRadius: 14,
    padding: 14,
    minHeight: 100,
    fontSize: 15,
    lineHeight: 22,
  },
  reviewCount: { fontSize: 12, textAlign: "right" },
  submitBtnWrapper: { borderRadius: 24, overflow: "hidden", marginTop: 8 },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
  },
  submitBtnText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  thankYouContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  thankYouCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  thankYouTitle: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 12,
    textAlign: "center",
  },
  thankYouSub: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 32,
  },
  doneBtn: { borderRadius: 24, overflow: "hidden" },
  doneBtnGrad: { paddingHorizontal: 32, paddingVertical: 16 },
  doneBtnText: { color: "#fff", fontSize: 16, fontWeight: "800" },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 4,
  },
  categoryCard: {
    borderRadius: 18,
    padding: 18,
    alignItems: "center",
    gap: 4,
  },
  categoryLabel: {
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
    letterSpacing: -0.2,
  },
  feedbackInputCard: {
    borderRadius: 20,
    borderWidth: 0.5,
    padding: 16,
    gap: 8,
    marginBottom: 4,
  },
  feedbackInput: { minHeight: 140, fontSize: 15, lineHeight: 22 },
  emailInput: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 16,
    borderWidth: 0.5,
    paddingHorizontal: 16,
    paddingVertical: 13,
    marginBottom: 4,
  },
  emailTextInput: { flex: 1, fontSize: 15 },
});
