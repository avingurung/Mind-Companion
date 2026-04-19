import React, {
  useState,
  useRef,
  useCallback,
  useEffect,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Platform,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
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
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { useColors } from "@/hooks/useColors";

// ─── Types ────────────────────────────────────────────────────────────────────
type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
};

// ─── Suggestion chips ─────────────────────────────────────────────────────────
const SUGGESTIONS = [
  "I feel anxious",
  "I can't sleep",
  "I need motivation",
  "I feel overwhelmed",
  "I'm feeling sad",
  "Help me calm down",
];

// ─── Starter message ──────────────────────────────────────────────────────────
const STARTER: Message = {
  id: "0",
  role: "assistant",
  content: "Hi! I am MindMate. How are you feeling today? 💜",
  timestamp: new Date(),
};

// ─── AI responses ─────────────────────────────────────────────────────────────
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

// ─── Format timestamp ─────────────────────────────────────────────────────────
function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// ─── Typing indicator ─────────────────────────────────────────────────────────
function TypingDots() {
  const dot1 = useSharedValue(0);
  const dot2 = useSharedValue(0);
  const dot3 = useSharedValue(0);

  useEffect(() => {
    const bounce = (sv: typeof dot1, delay: number) => {
      sv.value = withDelay(
        delay,
        withRepeat(
          withSequence(
            withTiming(-6, { duration: 300, easing: Easing.out(Easing.quad) }),
            withTiming(0, { duration: 300, easing: Easing.in(Easing.quad) })
          ),
          -1
        )
      );
    };
    bounce(dot1, 0);
    bounce(dot2, 150);
    bounce(dot3, 300);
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

// ─── Message bubble ───────────────────────────────────────────────────────────
function MessageBubble({ message, colors }: { message: Message; colors: ReturnType<typeof useColors> }) {
  const isUser = message.role === "user";

  return (
    <Animated.View
      entering={isUser ? FadeInRight.duration(250).springify() : FadeInLeft.duration(250).springify()}
      style={[styles.messageRow, isUser ? styles.userRow : styles.assistantRow]}
    >
      {/* AI avatar */}
      {!isUser && (
        <LinearGradient
          colors={["#6C63FF", "#A78BFA"]}
          style={styles.aiAvatar}
        >
          <Text style={{ fontSize: 13 }}>💜</Text>
        </LinearGradient>
      )}

      <View style={[styles.bubbleCol, isUser && { alignItems: "flex-end" }]}>
        <View
          style={[
            styles.bubble,
            isUser
              ? [styles.userBubble, { backgroundColor: colors.primary }]
              : [styles.aiBubble, { backgroundColor: "#fff", borderColor: "#EDE9FF" }],
          ]}
        >
          <Text
            style={[
              styles.bubbleText,
              { color: isUser ? "#fff" : "#1A1040" },
            ]}
          >
            {message.content}
          </Text>
        </View>
        <Text style={[styles.timeText, { color: colors.mutedForeground, alignSelf: isUser ? "flex-end" : "flex-start" }]}>
          {formatTime(message.timestamp)}
        </Text>
      </View>
    </Animated.View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<Message[]>([STARTER]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const flatListRef = useRef<FlatList>(null);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 80);
  }, []);

  const sendMessage = useCallback(
    (text?: string) => {
      const content = (text ?? input).trim();
      if (!content || isLoading) return;

      const userMsg: Message = {
        id: Date.now().toString(),
        role: "user",
        content,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setShowSuggestions(false);
      setIsLoading(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      scrollToBottom();

      const delay = 900 + Math.random() * 600;
      setTimeout(() => {
        const reply = getAIResponse(content);
        setMessages((prev) => [
          ...prev,
          { id: (Date.now() + 1).toString(), role: "assistant", content: reply, timestamp: new Date() },
        ]);
        setIsLoading(false);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        scrollToBottom();
      }, delay);
    },
    [input, isLoading, scrollToBottom]
  );

  const handleSuggestion = useCallback(
    (s: string) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      sendMessage(s);
    },
    [sendMessage]
  );

  return (
    <View style={{ flex: 1, backgroundColor: "#F5F3FF" }}>
      {/* Header */}
      <LinearGradient
        colors={["#6C63FF", "#8B7FFF"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.header, { paddingTop: topPadding + 10 }]}
      >
        <View style={styles.headerLeft}>
          <LinearGradient
            colors={["rgba(255,255,255,0.35)", "rgba(255,255,255,0.15)"]}
            style={styles.headerAvatar}
          >
            <Text style={{ fontSize: 20 }}>💜</Text>
          </LinearGradient>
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
          onPress={() => {
            setMessages([STARTER]);
            setShowSuggestions(true);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          }}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name="rotate-ccw" size={16} color="rgba(255,255,255,0.85)" />
        </TouchableOpacity>
      </LinearGradient>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
        keyboardVerticalOffset={0}
      >
        {/* Message list */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <MessageBubble message={item} colors={colors} />
          )}
          contentContainerStyle={[
            styles.messageList,
            { paddingBottom: 12 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={scrollToBottom}
          ListFooterComponent={
            isLoading ? (
              <Animated.View
                entering={FadeInLeft.duration(200)}
                style={[styles.messageRow, styles.assistantRow]}
              >
                <LinearGradient
                  colors={["#6C63FF", "#A78BFA"]}
                  style={styles.aiAvatar}
                >
                  <Text style={{ fontSize: 13 }}>💜</Text>
                </LinearGradient>
                <View style={[styles.bubble, styles.aiBubble, { backgroundColor: "#fff", borderColor: "#EDE9FF", paddingVertical: 16, paddingHorizontal: 18 }]}>
                  <TypingDots />
                </View>
              </Animated.View>
            ) : null
          }
        />

        {/* Suggestion chips */}
        {showSuggestions && (
          <View style={styles.suggestionsOuter}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.suggestionsScroll}
            >
              {SUGGESTIONS.map((s) => (
                <TouchableOpacity
                  key={s}
                  onPress={() => handleSuggestion(s)}
                  activeOpacity={0.78}
                  style={styles.chip}
                >
                  <Text style={styles.chipText}>{s}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Input bar */}
        <View
          style={[
            styles.inputBar,
            {
              borderTopColor: "#E8E4FF",
              paddingBottom: bottomInset > 0 ? bottomInset + 60 : 76,
            },
          ]}
        >
          <TextInput
            style={[
              styles.textInput,
              { color: colors.foreground, borderColor: "#DDD8FF" },
            ]}
            placeholder="Share how you're feeling..."
            placeholderTextColor="#B8B0E8"
            value={input}
            onChangeText={setInput}
            onSubmitEditing={() => sendMessage()}
            returnKeyType="send"
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            onPress={() => sendMessage()}
            disabled={!input.trim() || isLoading}
            activeOpacity={0.85}
            style={[
              styles.sendBtn,
              { backgroundColor: input.trim() && !isLoading ? "#6C63FF" : "#DDD8FF" },
            ]}
          >
            <Feather
              name="send"
              size={17}
              color={input.trim() && !isLoading ? "#fff" : "#B8B0E8"}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.35)",
  },
  headerTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 2,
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
    backgroundColor: "#4ade80",
  },
  onlineLabel: {
    color: "rgba(255,255,255,0.82)",
    fontSize: 12,
  },
  headerAction: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  messageList: {
    paddingHorizontal: 14,
    paddingTop: 14,
    gap: 4,
  },
  messageRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    marginBottom: 6,
  },
  userRow: {
    justifyContent: "flex-end",
  },
  assistantRow: {
    justifyContent: "flex-start",
  },
  aiAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    marginBottom: 18,
  },
  bubbleCol: {
    maxWidth: "76%",
    gap: 3,
  },
  bubble: {
    padding: 12,
    paddingHorizontal: 15,
  },
  userBubble: {
    borderRadius: 20,
    borderBottomRightRadius: 5,
  },
  aiBubble: {
    borderRadius: 20,
    borderBottomLeftRadius: 5,
    borderWidth: 1,
  },
  bubbleText: {
    fontSize: 15,
    lineHeight: 22,
  },
  timeText: {
    fontSize: 11,
    marginHorizontal: 4,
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
  suggestionsOuter: {
    borderTopWidth: 1,
    borderTopColor: "#EDE9FF",
    paddingVertical: 10,
    backgroundColor: "#FAF8FF",
  },
  suggestionsScroll: {
    paddingHorizontal: 14,
    gap: 8,
    flexDirection: "row",
  },
  chip: {
    backgroundColor: "#EDE9FF",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#DDD8FF",
  },
  chipText: {
    color: "#6C63FF",
    fontSize: 13,
    fontWeight: "600",
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    gap: 10,
    backgroundColor: "#FAF8FF",
  },
  textInput: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    fontSize: 15,
    maxHeight: 100,
    backgroundColor: "#fff",
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
});
