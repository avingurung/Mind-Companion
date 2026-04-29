import React, { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Platform,
  ScrollView,
  Dimensions,
  KeyboardAvoidingView,
  Modal,
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withRepeat,
  withDelay,
  Easing,
  FadeInUp,
  FadeInLeft,
  FadeInRight,
  FadeInDown,
} from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";
import { useChatMessages } from "@/hooks/useChatMessages";
import type { ChatMessage } from "@/types/database";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date | string;
};

const SUGGESTIONS = [
  { text: "I feel anxious", emoji: "😰" },
  { text: "I can't sleep", emoji: "🌙" },
  { text: "I need motivation", emoji: "⚡" },
  { text: "I feel overwhelmed", emoji: "😮‍💨" },
  { text: "I'm feeling sad", emoji: "💙" },
  { text: "Help me calm down", emoji: "🌬️" },
];

const STARTER: Message = {
  id: "starter",
  role: "assistant",
  content: "Hi! I am MindMate. How are you feeling today? 💜",
  timestamp: new Date(),
};

function toMessage(cm: ChatMessage): Message {
  return { id: cm.id, role: cm.role, content: cm.content, timestamp: cm.created_at };
}

function getAIResponse(msg: string): string {
  const t = msg.toLowerCase();
  if (t.includes("anxious") || t.includes("anxiety") || t.includes("panic") || t.includes("worried") || t.includes("nervous")) {
    return "I hear you — anxiety can feel really overwhelming. You're not alone in this. 💜\n\nTry this right now: breathe in slowly for 4 counts, hold for 4, then exhale for 4. Repeat three times. This activates your body's calming response.\n\nWhat's making you feel anxious? Talking about it often helps.";
  }
  if (t.includes("sleep") || t.includes("insomnia") || t.includes("can't sleep") || t.includes("awake")) {
    return "Sleep troubles are exhausting, both physically and mentally. 🌙\n\nA few things that genuinely help: try a body scan before bed — start at your feet and slowly relax each muscle up to your head. Keep your room cool and dark, and avoid screens 30 minutes before bed.\n\nIs it racing thoughts keeping you up, or something else?";
  }
  if (t.includes("motivat") || t.includes("inspired") || t.includes("lazy") || t.includes("can't do")) {
    return "The fact that you're reaching out shows real strength. 🌟\n\nMotivation often follows action, not the other way around. Try the '2-minute rule' — just start something for 2 minutes. Often you'll want to keep going.\n\nWhat's one small thing you've been wanting to do? Let's break it down together.";
  }
  if (t.includes("overwhelm") || t.includes("too much") || t.includes("stressed") || t.includes("stress")) {
    return "When everything piles up, it's hard to know where to start. That's completely human. 🤍\n\nTry the 5-4-3-2-1 grounding technique: name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, 1 you can taste. It anchors you in the present.\n\nWhat feels most pressing right now?";
  }
  if (t.includes("sad") || t.includes("depress") || t.includes("unhappy") || t.includes("crying") || t.includes("cry")) {
    return "I'm really glad you're sharing this with me. Feeling sad is painful, and it's okay to feel it fully rather than push it away. 💙\n\nYou don't have to have it all figured out. Sometimes just being with the feeling, without judging yourself, is enough.\n\nWould you like to talk about what's brought this on?";
  }
  if (t.includes("calm") || t.includes("breath") || t.includes("relax")) {
    return "Let's breathe together. 🌬️\n\nBox breathing is wonderful:\n• Inhale for 4 counts\n• Hold for 4 counts\n• Exhale for 4 counts\n• Hold for 4 counts\n\nRepeat this 4 times. Imagine releasing tension with each exhale. How do you feel after?";
  }
  if (t.includes("lonely") || t.includes("alone") || t.includes("nobody")) {
    return "Loneliness can feel like a heavy weight, and I want you to know — you matter, and you're not as alone as you might feel right now. 💜\n\nReaching out, even here, is a brave step. Connection doesn't have to be with many people — one genuine moment counts.\n\nWhat's going on for you right now?";
  }
  if (t.includes("angry") || t.includes("frustrated") || t.includes("mad")) {
    return "Anger is a completely valid emotion — it usually signals that something important to you has been crossed. 🔥\n\nBefore acting on it, try: taking 5 slow breaths, going for a brief walk, or writing out exactly what's bothering you. This gives your nervous system space to settle.\n\nWhat's got you feeling this way?";
  }
  if (t.includes("thank") || t.includes("thanks") || t.includes("helpful")) {
    return "It means a lot that I could help, even a little. 💜 You're doing something really positive by checking in with yourself. I'm always here whenever you need to talk.";
  }
  if (t.includes("good") || t.includes("great") || t.includes("happy") || t.includes("amazing") || t.includes("well")) {
    return "That's so wonderful to hear! 🌟 Moments of happiness and calm are worth cherishing. What's been going well for you? I'd love to hear about it.";
  }
  return "Thank you for trusting me with that. Your feelings are always valid here, no matter what. 💜\n\nI'm fully present with you. Would you like to try a calming exercise together, or would you prefer to keep talking? There's no rush — I'm listening.";
}

function formatTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function TypingDots() {
  const dot1 = useSharedValue(0);
  const dot2 = useSharedValue(0);
  const dot3 = useSharedValue(0);

  React.useEffect(() => {
    const bounce = (sv: typeof dot1, delay: number) => {
      sv.value = withDelay(delay, withRepeat(
        withSequence(
          withTiming(-7, { duration: 280, easing: Easing.out(Easing.quad) }),
          withTiming(0,  { duration: 280, easing: Easing.in(Easing.quad) })
        ), -1
      ));
    };
    bounce(dot1, 0);
    bounce(dot2, 140);
    bounce(dot3, 280);
  }, []);

  const d1Style = useAnimatedStyle(() => ({ transform: [{ translateY: dot1.value }] }));
  const d2Style = useAnimatedStyle(() => ({ transform: [{ translateY: dot2.value }] }));
  const d3Style = useAnimatedStyle(() => ({ transform: [{ translateY: dot3.value }] }));

  return (
    <View style={styles.typingDots}>
      <Animated.View style={[styles.dot, d1Style]} />
      <Animated.View style={[styles.dot, d2Style]} />
      <Animated.View style={[styles.dot, d3Style]} />
    </View>
  );
}

function MessageBubble({ message, colors }: { message: Message; colors: ReturnType<typeof useColors> }) {
  const isUser = message.role === "user";

  return (
    <Animated.View
      entering={isUser ? FadeInRight.duration(280) : FadeInLeft.duration(280)}
      style={[styles.messageRow, isUser ? styles.userRow : styles.assistantRow]}
    >
      {!isUser && (
        <LinearGradient colors={["#6C63FF", "#9B5CF6"]} style={styles.aiAvatar}>
          <Text style={{ fontSize: 14 }}>💜</Text>
        </LinearGradient>
      )}

      <View style={[styles.bubbleCol, isUser && { alignItems: "flex-end" }]}>
        {isUser ? (
          <LinearGradient
            colors={["#6C63FF", "#8B5CF6"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.bubble, styles.userBubble]}
          >
            <Text style={[styles.bubbleText, { color: "#fff" }]}>{message.content}</Text>
          </LinearGradient>
        ) : (
          <View style={[styles.bubble, styles.aiBubble]}>
            <Text style={[styles.bubbleText, { color: "#E8E4FF" }]}>{message.content}</Text>
          </View>
        )}
        <Text style={[styles.timeText, { color: colors.mutedForeground, alignSelf: isUser ? "flex-end" : "flex-start" }]}>
          {formatTime(message.timestamp)}
        </Text>
      </View>

      {isUser && (
        <View style={styles.userAvatar}>
          <Text style={{ fontSize: 14 }}>😊</Text>
        </View>
      )}
    </Animated.View>
  );
}

export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const chat   = useChatMessages();
  const { addMessage, clearHistory } = chat;

  const [input, setInput]                         = useState("");
  const [isSending, setIsSending]                 = useState(false);
  const [inputFocused, setInputFocused]           = useState(false);
  const [optimisticUserMsg, setOptimisticUserMsg] = useState<Message | null>(null);
  const [failedMessages, setFailedMessages]       = useState<Message[]>([]);
  const [showFailedToast, setShowFailedToast]     = useState(false);
  const [showClearModal, setShowClearModal]       = useState(false);
  const [isClearing, setIsClearing]               = useState(false);

  const flatListRef = useRef<FlatList>(null);

  const topPadding  = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const sendBtnScale = useSharedValue(1);
  const sendBtnStyle = useAnimatedStyle(() => ({ transform: [{ scale: sendBtnScale.value }] }));

  // ── Display state ────────────────────────────────────────────────────────────
  // Combine DB messages with any optimistic/failed local messages.
  const dbMessages = chat.messages.map(toMessage);
  const listData: Message[] = [
    ...dbMessages,
    ...failedMessages,
    ...(optimisticUserMsg ? [optimisticUserMsg] : []),
  ];
  const showStarter     = listData.length === 0 && !chat.loading && !chat.error;
  const finalListData   = showStarter ? [STARTER] : listData;
  const showSuggestions = showStarter && !isSending;

  // ── Helpers ──────────────────────────────────────────────────────────────────
  const scrollToBottom = useCallback(() => {
    setTimeout(() => { flatListRef.current?.scrollToEnd({ animated: true }); }, 80);
  }, []);

  // ── Send ─────────────────────────────────────────────────────────────────────
  const sendMessage = useCallback(async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || isSending) return;

    sendBtnScale.value = withSequence(withTiming(0.85, { duration: 80 }), withTiming(1, { duration: 100 }));

    // Show optimistic user bubble immediately
    const optimistic: Message = { id: `pending-${Date.now()}`, role: "user", content, timestamp: new Date() };
    setOptimisticUserMsg(optimistic);
    setInput("");
    setIsSending(true);
    scrollToBottom();

    const saved = await addMessage("user", content);
    setOptimisticUserMsg(null); // hook now has the real row (or nothing on failure)

    if (!saved) {
      // Keep the message visible as a "failed" entry so user can retry
      setFailedMessages((prev) => [...prev, optimistic]);
      setShowFailedToast(true);
      setTimeout(() => setShowFailedToast(false), 3000);
      setIsSending(false);
      return;
    }
    scrollToBottom();

    const delay = 900 + Math.random() * 600;
    setTimeout(async () => {
      const reply = getAIResponse(content);
      await addMessage("assistant", reply);
      setIsSending(false);
      scrollToBottom();
    }, delay);
  }, [input, isSending, addMessage, scrollToBottom]);

  const handleSuggestion = useCallback((s: string) => {
    sendMessage(s);
  }, [sendMessage]);

  // ── Clear chat ───────────────────────────────────────────────────────────────
  const handleClearConfirm = useCallback(async () => {
    setIsClearing(true);
    const ok = await clearHistory();
    setIsClearing(false);
    setShowClearModal(false);
    if (ok) {
      setFailedMessages([]);
      setOptimisticUserMsg(null);
    }
  }, [clearHistory]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <LinearGradient
        colors={["#1A1838", "#201E42"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: topPadding + 18 }]}
      >
        <View style={styles.headerDecor} />

        <View style={styles.headerLeft}>
          <View style={styles.headerAvatarWrapper}>
            <LinearGradient colors={["rgba(255,255,255,0.3)", "rgba(255,255,255,0.15)"]} style={styles.headerAvatar}>
              <Text style={{ fontSize: 22 }}>💜</Text>
            </LinearGradient>
            <View style={styles.headerOnlineDot} />
          </View>
          <View>
            <Text style={styles.headerTitle}>MindMate AI</Text>
            <View style={styles.onlinePill}>
              <View style={styles.onlineDot} />
              <Text style={styles.onlineLabel}>Always here for you</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.headerAction}
          onPress={() => setShowClearModal(true)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name="rotate-ccw" size={16} color="rgba(255,255,255,0.85)" />
        </TouchableOpacity>
      </LinearGradient>

      {/* ── Error banner ────────────────────────────────────────────────────── */}
      {chat.error && (
        <View style={styles.errorBanner}>
          <Feather name="alert-circle" size={14} color="#F87171" />
          <Text style={styles.errorText} numberOfLines={1}>Couldn't load messages</Text>
          <TouchableOpacity onPress={() => chat.refetch()} style={styles.retryBtn}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding" keyboardVerticalOffset={0}>

        {/* ── Message list / loading ───────────────────────────────────────── */}
        {chat.loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#A78BFA" />
            <Text style={styles.loadingText}>Loading messages…</Text>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={finalListData}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <MessageBubble message={item} colors={colors} />}
            contentContainerStyle={[styles.messageList, { paddingBottom: 12 }]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={scrollToBottom}
            ListHeaderComponent={
              showSuggestions && finalListData.length === 1 ? (
                <Animated.View entering={FadeInDown.delay(200)} style={styles.welcomeCard}>
                  <View style={styles.welcomeCardInner}>
                    <Text style={styles.welcomeCardTitle}>How can I help? 💜</Text>
                    <Text style={styles.welcomeCardSub}>I'm here to listen, support, and guide you through whatever you're feeling.</Text>
                  </View>
                </Animated.View>
              ) : null
            }
            ListFooterComponent={
              isSending ? (
                <Animated.View entering={FadeInLeft.duration(200)} style={[styles.messageRow, styles.assistantRow]}>
                  <LinearGradient colors={["#6C63FF", "#9B5CF6"]} style={styles.aiAvatar}>
                    <Text style={{ fontSize: 14 }}>💜</Text>
                  </LinearGradient>
                  <View style={[styles.bubble, styles.aiBubble, { paddingVertical: 16, paddingHorizontal: 18 }]}>
                    <TypingDots />
                  </View>
                </Animated.View>
              ) : null
            }
          />
        )}

        {/* ── Suggestion chips ────────────────────────────────────────────── */}
        {showSuggestions && (
          <Animated.View entering={FadeInUp.delay(100)} style={styles.suggestionsOuter}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.suggestionsScroll}>
              {SUGGESTIONS.map((s) => (
                <TouchableOpacity
                  key={s.text}
                  onPress={() => handleSuggestion(s.text)}
                  activeOpacity={0.78}
                  style={styles.chip}
                >
                  <Text style={styles.chipEmoji}>{s.emoji}</Text>
                  <Text style={styles.chipText}>{s.text}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Animated.View>
        )}

        {/* ── Failed-to-send toast ─────────────────────────────────────────── */}
        {showFailedToast && (
          <Animated.View entering={FadeInUp.duration(200)} style={styles.failedToast}>
            <Feather name="wifi-off" size={13} color="#F87171" />
            <Text style={styles.failedToastText}>Failed to send — check your connection</Text>
          </Animated.View>
        )}

        {/* ── Input bar ───────────────────────────────────────────────────── */}
        <View style={[
          styles.inputBar,
          inputFocused && { borderTopColor: "rgba(108,99,255,0.4)" },
          { paddingBottom: bottomInset > 0 ? bottomInset + 60 : 76 },
        ]}>
          <View style={[styles.inputWrapper, inputFocused && { borderColor: "#6C63FF", borderWidth: 1.5 }]}>
            <TextInput
              style={[styles.textInput, { color: "#E8E4FF" }]}
              placeholder="Share how you're feeling..."
              placeholderTextColor="rgba(167,139,250,0.5)"
              value={input}
              onChangeText={setInput}
              onSubmitEditing={() => sendMessage()}
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
              returnKeyType="send"
              multiline
              maxLength={500}
            />
          </View>
          <Animated.View style={sendBtnStyle}>
            <TouchableOpacity
              onPress={() => sendMessage()}
              disabled={!input.trim() || isSending}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={input.trim() && !isSending ? ["#6C63FF", "#8B5CF6"] : ["rgba(255,255,255,0.08)", "rgba(255,255,255,0.08)"]}
                style={styles.sendBtn}
              >
                <Feather name="send" size={17} color={input.trim() && !isSending ? "#fff" : "rgba(167,139,250,0.4)"} />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>

      </KeyboardAvoidingView>

      {/* ── Clear-chat confirmation modal ─────────────────────────────────── */}
      <Modal
        visible={showClearModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowClearModal(false)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View entering={FadeInDown.duration(220)} style={styles.modalCard}>
            <LinearGradient colors={["#201E42", "#1A1838"]} style={styles.modalInner}>
              <View style={styles.modalIconWrap}>
                <Feather name="rotate-ccw" size={22} color="#A78BFA" />
              </View>
              <Text style={styles.modalTitle}>Clear Chat History?</Text>
              <Text style={styles.modalBody}>
                All messages will be permanently deleted and cannot be recovered.
              </Text>
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setShowClearModal(false)}
                  disabled={isClearing}
                >
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalConfirmBtn}
                  onPress={handleClearConfirm}
                  disabled={isClearing}
                >
                  {isClearing
                    ? <ActivityIndicator size="small" color="#fff" />
                    : <Text style={styles.modalConfirmText}>Clear All</Text>
                  }
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </Animated.View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    overflow: "hidden",
  },
  headerDecor: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(255,255,255,0.06)",
    top: -60,
    right: -30,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerAvatarWrapper: { position: "relative" },
  headerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
  },
  headerOnlineDot: {
    position: "absolute",
    bottom: 1,
    right: 1,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#A78BFA",
    borderWidth: 2,
    borderColor: "#1A1838",
  },
  headerTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 3,
    letterSpacing: -0.3,
  },
  onlinePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#A78BFA",
  },
  onlineLabel: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    fontWeight: "500",
  },
  headerAction: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  // ── Loading ────────────────────────────────────────────────────────────────
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 14,
  },
  loadingText: {
    color: "rgba(167,139,250,0.6)",
    fontSize: 14,
  },
  // ── Error banner ───────────────────────────────────────────────────────────
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "rgba(248,113,113,0.1)",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(248,113,113,0.2)",
  },
  errorText: {
    flex: 1,
    color: "#F87171",
    fontSize: 13,
  },
  retryBtn: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: "rgba(248,113,113,0.15)",
    borderWidth: 1,
    borderColor: "rgba(248,113,113,0.3)",
  },
  retryText: {
    color: "#F87171",
    fontSize: 12,
    fontWeight: "600",
  },
  // ── Failed toast ───────────────────────────────────────────────────────────
  failedToast: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginHorizontal: 16,
    marginBottom: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: "rgba(248,113,113,0.12)",
    borderWidth: 1,
    borderColor: "rgba(248,113,113,0.25)",
  },
  failedToastText: {
    color: "#F87171",
    fontSize: 13,
    fontWeight: "500",
  },
  // ── Messages ───────────────────────────────────────────────────────────────
  messageList: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 4,
  },
  welcomeCard: {
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 16,
  },
  welcomeCardInner: {
    padding: 18,
    alignItems: "center",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.2)",
    backgroundColor: "rgba(108,99,255,0.12)",
  },
  welcomeCardTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#C4B5FD",
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  welcomeCardSub: {
    fontSize: 13,
    color: "rgba(196,181,253,0.7)",
    textAlign: "center",
    lineHeight: 20,
  },
  messageRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    marginBottom: 8,
  },
  userRow: { justifyContent: "flex-end" },
  assistantRow: { justifyContent: "flex-start" },
  aiAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    marginBottom: 20,
  },
  userAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(108,99,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    marginBottom: 20,
  },
  bubbleCol: {
    maxWidth: "72%",
    gap: 4,
  },
  bubble: {
    padding: 13,
    paddingHorizontal: 16,
  },
  userBubble: {
    borderRadius: 22,
    borderBottomRightRadius: 6,
  },
  aiBubble: {
    borderRadius: 22,
    borderBottomLeftRadius: 6,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.2)",
  },
  bubbleText: {
    fontSize: 15,
    lineHeight: 23,
  },
  timeText: {
    fontSize: 11,
    marginHorizontal: 4,
    fontWeight: "400",
  },
  typingDots: {
    flexDirection: "row",
    gap: 5,
    alignItems: "center",
    height: 18,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#A78BFA",
  },
  // ── Suggestions ────────────────────────────────────────────────────────────
  suggestionsOuter: {
    borderTopWidth: 1,
    borderTopColor: "rgba(167,139,250,0.15)",
    paddingVertical: 12,
    backgroundColor: "rgba(255,255,255,0.03)",
  },
  suggestionsScroll: {
    paddingHorizontal: 16,
    gap: 8,
    flexDirection: "row",
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(108,99,255,0.18)",
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.25)",
  },
  chipEmoji: { fontSize: 14 },
  chipText: {
    color: "#C4B5FD",
    fontSize: 13,
    fontWeight: "600",
  },
  // ── Input bar ──────────────────────────────────────────────────────────────
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(167,139,250,0.15)",
    gap: 10,
    backgroundColor: "rgba(255,255,255,0.03)",
  },
  inputWrapper: {
    flex: 1,
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.25)",
    borderRadius: 26,
    backgroundColor: "rgba(255,255,255,0.06)",
    paddingHorizontal: 4,
  },
  textInput: {
    paddingHorizontal: 14,
    paddingTop: 11,
    paddingBottom: 11,
    fontSize: 15,
    maxHeight: 100,
  },
  sendBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
  },
  // ── Clear-chat modal ───────────────────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  modalCard: {
    width: "100%",
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.2)",
  },
  modalInner: {
    padding: 28,
    alignItems: "center",
    gap: 10,
  },
  modalIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(167,139,250,0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  modalTitle: {
    color: "#E8E4FF",
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
    textAlign: "center",
  },
  modalBody: {
    color: "rgba(196,181,253,0.7)",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
    marginBottom: 6,
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
    marginTop: 4,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.2)",
    alignItems: "center",
  },
  modalCancelText: {
    color: "#C4B5FD",
    fontSize: 15,
    fontWeight: "600",
  },
  modalConfirmBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 16,
    backgroundColor: "#6C63FF",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 46,
  },
  modalConfirmText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
});
