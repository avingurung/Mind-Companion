import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Dimensions,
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
  withTiming,
  SlideInRight,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useColors } from "@/hooks/useColors";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// ─── Notification types ───────────────────────────────────────────────────────
type NotifType =
  | "reminder"
  | "insight"
  | "streak"
  | "tip"
  | "update"
  | "achievement";

type Notification = {
  id: string;
  type: NotifType;
  title: string;
  message: string;
  time: string;
  read: boolean;
  icon: string;
  color: string;
  action?: string;
};

// ─── Sample notifications ─────────────────────────────────────────────────────
const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: "1",
    type: "reminder",
    title: "Daily Check-in",
    message: "How are you feeling today? Take 30 seconds to log your mood.",
    time: "Just now",
    read: false,
    icon: "heart",
    color: "#6C63FF",
    action: "Check in now",
  },
  {
    id: "2",
    type: "streak",
    title: "Streak Alert! 🔥",
    message: "You're on a 3-day streak! Check in today to keep it going.",
    time: "2 hours ago",
    read: false,
    icon: "zap",
    color: "#F59E0B",
    action: "Keep streak",
  },
  {
    id: "3",
    type: "insight",
    title: "Weekly Insight",
    message:
      "Your mood has been improving this week! You felt 'Good' or 'Amazing' 4 out of 5 days.",
    time: "Yesterday",
    read: false,
    icon: "trending-up",
    color: "#22C55E",
    action: "View details",
  },
  {
    id: "4",
    type: "tip",
    title: "Breathing Tip",
    message:
      "Feeling stressed? Try the 4-7-8 breathing technique. Just 2 minutes can reduce anxiety by 40%.",
    time: "2 days ago",
    read: true,
    icon: "wind",
    color: "#7C3AED",
    action: "Try it now",
  },
  {
    id: "5",
    type: "achievement",
    title: "Achievement Unlocked! 🏆",
    message:
      "You've completed your first week of mood tracking. You're building a powerful habit!",
    time: "3 days ago",
    read: true,
    icon: "award",
    color: "#A78BFA",
  },
  {
    id: "6",
    type: "insight",
    title: "Pattern Detected",
    message:
      "We noticed your mood tends to dip on Mondays. Would you like some Monday motivation tips?",
    time: "4 days ago",
    read: true,
    icon: "bar-chart-2",
    color: "#6C63FF",
    action: "Show tips",
  },
  {
    id: "7",
    type: "tip",
    title: "Evening Routine",
    message:
      "A consistent bedtime routine can improve your mood by up to 25%. Try journaling before bed.",
    time: "5 days ago",
    read: true,
    icon: "moon",
    color: "#8B5CF6",
    action: "Start journal",
  },
  {
    id: "8",
    type: "update",
    title: "New Feature: Sleep Tracker",
    message:
      "Track your sleep quality alongside your mood to discover powerful patterns. Available in Pro.",
    time: "1 week ago",
    read: true,
    icon: "star",
    color: "#F59E0B",
    action: "Upgrade to Pro",
  },
];

const TYPE_LABELS: Record<NotifType, string> = {
  reminder: "Reminder",
  insight: "Insight",
  streak: "Streak",
  tip: "Tip",
  update: "Update",
  achievement: "Achievement",
};

// ─── Notification card ────────────────────────────────────────────────────────
function NotifCard({
  notif,
  index,
  onRead,
  onDismiss,
}: {
  notif: Notification;
  index: number;
  onRead: (id: string) => void;
  onDismiss: (id: string) => void;
}) {
  const colors = useColors();
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handleAction = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onRead(notif.id);
    if (notif.action === "Check in now" || notif.action === "Keep streak") {
      router.push("/checkin");
    } else if (
      notif.action === "Try it now" ||
      notif.action === "Start journal"
    ) {
      router.push("/breathing");
    } else if (notif.action === "View details") {
      router.push("/(tabs)/mood");
    } else if (notif.action === "Upgrade to Pro") {
      router.push("/(tabs)/profile");
    }
  };

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 60).springify()}
      style={style}
    >
      <TouchableOpacity
        onPressIn={() => {
          scale.value = withSpring(0.98, { damping: 12 });
        }}
        onPressOut={() => {
          scale.value = withSpring(1, { damping: 12 });
        }}
        onPress={() => {
          onRead(notif.id);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }}
        activeOpacity={1}
        style={[
          styles.notifCard,
          {
            backgroundColor: colors.card,
            borderColor: notif.read ? colors.border : notif.color + "30",
            borderWidth: notif.read ? 0.5 : 1.5,
          },
        ]}
      >
        {/* Unread dot */}
        {!notif.read && (
          <View style={[styles.unreadDot, { backgroundColor: notif.color }]} />
        )}

        <View style={styles.notifContent}>
          {/* Icon */}
          <LinearGradient
            colors={[notif.color + "25", notif.color + "10"]}
            style={styles.notifIcon}
          >
            <Feather name={notif.icon as any} size={18} color={notif.color} />
          </LinearGradient>

          {/* Text */}
          <View style={styles.notifText}>
            <View style={styles.notifTopRow}>
              <View
                style={[
                  styles.typeBadge,
                  { backgroundColor: notif.color + "18" },
                ]}
              >
                <Text style={[styles.typeBadgeText, { color: notif.color }]}>
                  {TYPE_LABELS[notif.type]}
                </Text>
              </View>
              <Text
                style={[styles.notifTime, { color: colors.mutedForeground }]}
              >
                {notif.time}
              </Text>
            </View>

            <Text
              style={[
                styles.notifTitle,
                { color: colors.foreground },
                !notif.read && { fontWeight: "800" },
              ]}
            >
              {notif.title}
            </Text>
            <Text
              style={[styles.notifMessage, { color: colors.mutedForeground }]}
              numberOfLines={2}
            >
              {notif.message}
            </Text>

            {/* Action button */}
            {notif.action && (
              <TouchableOpacity
                onPress={handleAction}
                style={[
                  styles.actionBtn,
                  {
                    backgroundColor: notif.color + "15",
                    borderColor: notif.color + "30",
                  },
                ]}
              >
                <Text style={[styles.actionBtnText, { color: notif.color }]}>
                  {notif.action}
                </Text>
                <Feather name="arrow-right" size={12} color={notif.color} />
              </TouchableOpacity>
            )}
          </View>

          {/* Dismiss */}
          <TouchableOpacity
            onPress={() => {
              onDismiss(notif.id);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            style={styles.dismissBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Feather name="x" size={14} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────
function EmptyState() {
  const colors = useColors();
  return (
    <Animated.View
      entering={FadeInDown.delay(100).springify()}
      style={styles.emptyState}
    >
      <LinearGradient
        colors={["#6C63FF18", "#A78BFA08"]}
        style={styles.emptyGradient}
      >
        <Text style={{ fontSize: 56, marginBottom: 12 }}>🔔</Text>
        <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
          All caught up!
        </Text>
        <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
          No new notifications right now. We'll let you know when something
          important comes up.
        </Text>
      </LinearGradient>
    </Animated.View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function NotificationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const [notifications, setNotifications] = useState<Notification[]>(
    INITIAL_NOTIFICATIONS,
  );
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered =
    filter === "unread" ? notifications.filter((n) => !n.read) : notifications;

  const markRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  };

  const markAllRead = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const dismiss = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const clearAll = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    setNotifications([]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={["#3B35B0", "#6C63FF", "#9B8FFF"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: topPadding + 12 }]}
      >
        <View style={styles.headerDecor1} />
        <View style={styles.headerDecor2} />

        <Animated.View
          entering={FadeInDown.delay(0).springify()}
          style={styles.headerTop}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Feather name="arrow-left" size={20} color="#fff" />
          </TouchableOpacity>

          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Notifications</Text>
            <Text style={styles.headerSubtitle}>
              {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
            </Text>
          </View>

          {unreadCount > 0 && (
            <TouchableOpacity onPress={markAllRead} style={styles.markAllBtn}>
              <Feather name="check-circle" size={14} color="#fff" />
              <Text style={styles.markAllText}>Mark all read</Text>
            </TouchableOpacity>
          )}
        </Animated.View>

        {/* Stats row */}
        <Animated.View
          entering={FadeInDown.delay(80).springify()}
          style={styles.statsRow}
        >
          <View style={styles.statPill}>
            <View style={[styles.statDot, { backgroundColor: "#6C63FF" }]} />
            <Text style={styles.statText}>{notifications.length} total</Text>
          </View>
          <View style={styles.statPill}>
            <View style={[styles.statDot, { backgroundColor: "#F59E0B" }]} />
            <Text style={styles.statText}>{unreadCount} unread</Text>
          </View>
          <View style={styles.statPill}>
            <View style={[styles.statDot, { backgroundColor: "#22C55E" }]} />
            <Text style={styles.statText}>
              {notifications.length - unreadCount} read
            </Text>
          </View>
        </Animated.View>
      </LinearGradient>

      {/* Filter tabs */}
      <Animated.View
        entering={FadeInDown.delay(120).springify()}
        style={[
          styles.filterRow,
          { backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        {(["all", "unread"] as const).map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => {
              setFilter(f);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            style={[styles.filterTab, filter === f && styles.filterTabActive]}
          >
            <Text
              style={[
                styles.filterText,
                { color: filter === f ? "#6C63FF" : colors.mutedForeground },
              ]}
            >
              {f === "all"
                ? "All"
                : `Unread ${unreadCount > 0 ? `(${unreadCount})` : ""}`}
            </Text>
            {filter === f && <View style={styles.filterUnderline} />}
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          onPress={clearAll}
          style={styles.clearBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={[styles.clearText, { color: "#EF4444" }]}>
            Clear all
          </Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Notification list */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.body,
          { paddingBottom: bottomPadding + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {filtered.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            {/* Unread section */}
            {filter === "all" && filtered.some((n) => !n.read) && (
              <>
                <Text
                  style={[styles.groupTitle, { color: colors.mutedForeground }]}
                >
                  New
                </Text>
                {filtered
                  .filter((n) => !n.read)
                  .map((n, i) => (
                    <NotifCard
                      key={n.id}
                      notif={n}
                      index={i}
                      onRead={markRead}
                      onDismiss={dismiss}
                    />
                  ))}
              </>
            )}

            {/* Read section */}
            {filter === "all" && filtered.some((n) => n.read) && (
              <>
                <Text
                  style={[
                    styles.groupTitle,
                    { color: colors.mutedForeground, marginTop: 20 },
                  ]}
                >
                  Earlier
                </Text>
                {filtered
                  .filter((n) => n.read)
                  .map((n, i) => (
                    <NotifCard
                      key={n.id}
                      notif={n}
                      index={i}
                      onRead={markRead}
                      onDismiss={dismiss}
                    />
                  ))}
              </>
            )}

            {/* Unread filter view */}
            {filter === "unread" &&
              filtered.map((n, i) => (
                <NotifCard
                  key={n.id}
                  notif={n}
                  index={i}
                  onRead={markRead}
                  onDismiss={dismiss}
                />
              ))}
          </>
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
    overflow: "hidden",
  },
  headerDecor1: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(255,255,255,0.06)",
    top: -60,
    right: -40,
  },
  headerDecor2: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255,255,255,0.04)",
    bottom: -20,
    left: 60,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    marginBottom: 16,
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
    marginTop: 2,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 3,
  },
  headerSubtitle: {
    color: "rgba(255,255,255,0.72)",
    fontSize: 13,
  },
  markAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    marginTop: 2,
  },
  markAllText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  statsRow: {
    flexDirection: "row",
    gap: 8,
  },
  statPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  statDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statText: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 12,
    fontWeight: "600",
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    borderBottomWidth: 0.5,
  },
  filterTab: {
    paddingVertical: 14,
    paddingHorizontal: 4,
    marginRight: 24,
    position: "relative",
  },
  filterTabActive: {},
  filterText: {
    fontSize: 14,
    fontWeight: "600",
  },
  filterUnderline: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: "#6C63FF",
    borderRadius: 1,
  },
  clearBtn: { marginLeft: "auto" },
  clearText: { fontSize: 13, fontWeight: "600" },
  body: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  groupTitle: {
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  notifCard: {
    borderRadius: 20,
    marginBottom: 10,
    overflow: "hidden",
    position: "relative",
  },
  unreadDot: {
    position: "absolute",
    top: 16,
    left: 16,
    width: 8,
    height: 8,
    borderRadius: 4,
    zIndex: 1,
  },
  notifContent: {
    flexDirection: "row",
    padding: 16,
    paddingLeft: 32,
    gap: 12,
    alignItems: "flex-start",
  },
  notifIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  notifText: { flex: 1, gap: 4 },
  notifTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  notifTime: { fontSize: 11 },
  notifTitle: { fontSize: 15, fontWeight: "700", letterSpacing: -0.2 },
  notifMessage: { fontSize: 13, lineHeight: 20 },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 6,
  },
  actionBtnText: { fontSize: 12, fontWeight: "700" },
  dismissBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  emptyState: {
    borderRadius: 24,
    overflow: "hidden",
    marginTop: 40,
  },
  emptyGradient: {
    padding: 40,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  emptyDesc: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
    maxWidth: 260,
  },
});
