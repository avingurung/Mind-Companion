import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Platform,
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import * as Haptics from "expo-haptics";

import { useColors } from "@/hooks/useColors";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

const SUGGESTIONS = [
  "I'm feeling anxious today",
  "Help me with breathing",
  "I need some motivation",
  "I'm having trouble sleeping",
];

const STARTER_MESSAGE: Message = {
  id: "0",
  role: "assistant",
  content:
    "Hi, I'm MindMate AI. I'm here to listen and support you. How are you feeling today? Remember, this is a safe space — you can share anything on your mind.",
};

function MessageBubble({ message }: { message: Message }) {
  const colors = useColors();
  const isUser = message.role === "user";

  return (
    <View
      style={[
        styles.messageBubbleRow,
        isUser ? styles.userRow : styles.assistantRow,
      ]}
    >
      {!isUser && (
        <LinearGradient
          colors={[colors.gradientStart, colors.gradientEnd]}
          style={styles.avatarCircle}
        >
          <Feather name="heart" size={14} color="#fff" />
        </LinearGradient>
      )}
      <View
        style={[
          styles.bubble,
          isUser
            ? { backgroundColor: colors.primary }
            : {
                backgroundColor: colors.card,
                borderWidth: 1,
                borderColor: colors.border,
              },
        ]}
      >
        <Text
          style={[
            styles.bubbleText,
            { color: isUser ? "#fff" : colors.foreground },
          ]}
        >
          {message.content}
        </Text>
      </View>
    </View>
  );
}

function Suggestions({
  suggestions,
  onSelect,
  colors,
}: {
  suggestions: string[];
  onSelect: (s: string) => void;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={styles.suggestionsWrap}>
      {suggestions.map((s) => (
        <TouchableOpacity
          key={s}
          onPress={() => onSelect(s)}
          style={[
            styles.suggestionChip,
            { backgroundColor: colors.secondary, borderColor: colors.border },
          ]}
          activeOpacity={0.75}
        >
          <Text style={[styles.suggestionText, { color: colors.primary }]}>
            {s}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<Message[]>([STARTER_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const getAIResponse = (userMsg: string): string => {
    const lower = userMsg.toLowerCase();
    if (lower.includes("anxious") || lower.includes("anxiety") || lower.includes("worried")) {
      return "It's completely understandable to feel anxious sometimes. Try this: take a slow breath in for 4 counts, hold for 4, then exhale for 4. Repeat 3 times. Anxiety often tells us we care about something important. What specifically is making you feel this way?";
    }
    if (lower.includes("sad") || lower.includes("depressed") || lower.includes("unhappy")) {
      return "I hear you. Feeling sad is a valid emotion, and it's okay to sit with it. You don't have to force yourself to feel better right away. Would you like to talk about what's making you feel this way, or would a guided breathing exercise help right now?";
    }
    if (lower.includes("sleep") || lower.includes("insomnia") || lower.includes("tired")) {
      return "Sleep issues are incredibly common. Try a 10-minute body scan before bed — starting from your toes, slowly relax each muscle group up to your head. Avoid screens 30 minutes before sleep and keep your room cool. Would you like me to guide you through a sleep meditation?";
    }
    if (lower.includes("breath") || lower.includes("breathing") || lower.includes("calm")) {
      return "Box breathing is wonderful for calming the nervous system. Breathe IN for 4 seconds... HOLD for 4... OUT for 4... HOLD for 4. Repeat this cycle 4 times. As you do it, imagine releasing tension with each exhale. How are you feeling now?";
    }
    if (lower.includes("motivat") || lower.includes("inspired") || lower.includes("help")) {
      return "You showed up today, and that takes courage. Progress isn't always visible — sometimes it's just getting through the day. What's one small thing you could do in the next 10 minutes that would make you feel proud? Even something tiny counts.";
    }
    if (lower.includes("stress") || lower.includes("overwhelm")) {
      return "When everything feels like too much, try grounding yourself: name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, 1 you can taste. This anchors you in the present moment. What's the most pressing thing on your mind right now?";
    }
    return "Thank you for sharing that with me. Your feelings are valid and I'm here for you. Would you like to try a calming exercise together, or would you prefer to continue talking? I'm listening.";
  };

  const sendMessage = () => {
    if (!input.trim() || isLoading) return;
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
    };
    const userInput = input.trim();
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    setTimeout(() => {
      const response = getAIResponse(userInput);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: response,
        },
      ]);
      setIsLoading(false);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }, 1200);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={[colors.gradientStart, colors.gradientEnd]}
        style={[styles.chatHeader, { paddingTop: topPadding + 12 }]}
      >
        <View style={styles.chatHeaderContent}>
          <View style={styles.avatarRow}>
            <View style={styles.headerAvatar}>
              <Feather name="heart" size={20} color="#fff" />
            </View>
            <View>
              <Text style={styles.chatHeaderTitle}>MindMate AI</Text>
              <Text style={styles.chatHeaderSubtitle}>
                Your mental wellness companion
              </Text>
            </View>
          </View>
          <View style={styles.onlineIndicator}>
            <View style={styles.onlineDot} />
            <Text style={styles.onlineText}>Online</Text>
          </View>
        </View>
      </LinearGradient>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
        keyboardVerticalOffset={0}
      >
        {messages.length <= 1 && (
          <View style={styles.suggestionsContainer}>
            <Suggestions
              suggestions={SUGGESTIONS}
              onSelect={(s) => setInput(s)}
              colors={colors}
            />
          </View>
        )}

        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <MessageBubble message={item} />}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: true })
          }
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListFooterComponent={
            isLoading ? (
              <View style={[styles.messageBubbleRow, styles.assistantRow]}>
                <LinearGradient
                  colors={[colors.gradientStart, colors.gradientEnd]}
                  style={styles.avatarCircle}
                >
                  <Feather name="heart" size={14} color="#fff" />
                </LinearGradient>
                <View
                  style={[
                    styles.bubble,
                    {
                      backgroundColor: colors.card,
                      borderWidth: 1,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <ActivityIndicator size="small" color={colors.primary} />
                </View>
              </View>
            ) : null
          }
        />

        {/* Input Bar */}
        <View
          style={[
            styles.inputBar,
            {
              backgroundColor: colors.card,
              borderTopColor: colors.border,
              paddingBottom: bottomInset + 80,
            },
          ]}
        >
          <TextInput
            style={[
              styles.textInput,
              {
                backgroundColor: colors.background,
                color: colors.foreground,
                borderColor: colors.border,
              },
            ]}
            placeholder="Share how you're feeling..."
            placeholderTextColor={colors.mutedForeground}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={sendMessage}
            returnKeyType="send"
            multiline
          />
          <TouchableOpacity
            onPress={sendMessage}
            style={[
              styles.sendBtn,
              {
                backgroundColor: input.trim() ? colors.primary : colors.muted,
              },
            ]}
            activeOpacity={0.85}
          >
            <Feather
              name="send"
              size={18}
              color={input.trim() ? "#fff" : colors.mutedForeground}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  chatHeader: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  chatHeaderContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  chatHeaderTitle: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
  },
  chatHeaderSubtitle: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
  },
  onlineIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#4ade80",
  },
  onlineText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "500",
  },
  suggestionsContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  suggestionsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  suggestionChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  suggestionText: {
    fontSize: 13,
    fontWeight: "500",
  },
  messageList: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  messageBubbleRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    marginBottom: 8,
  },
  userRow: {
    justifyContent: "flex-end",
  },
  assistantRow: {
    justifyContent: "flex-start",
  },
  avatarCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  bubble: {
    maxWidth: "75%",
    padding: 14,
    borderRadius: 18,
  },
  bubbleText: {
    fontSize: 15,
    lineHeight: 22,
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    gap: 10,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    fontSize: 15,
    maxHeight: 100,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
});
