import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  Alert,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  FadeInDown,
  FadeInUp,
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { router } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { useProfile } from "@/hooks/useProfile";
import { supabase } from "@/lib/supabase";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// ─── Avatar options ───────────────────────────────────────────────────────────
const AVATARS = ["🧠", "🌸", "🌙", "⭐", "🦋", "🌊", "🔮", "🌿", "💫", "🎯", "🦄", "🌈"];

const MOODS_GOALS = [
  "Reduce anxiety",
  "Sleep better",
  "Build confidence",
  "Manage stress",
  "Improve focus",
  "Feel happier",
  "Build habits",
  "Be more mindful",
];

// ─── Input field ──────────────────────────────────────────────────────────────
function InputField({
  label, value, onChangeText, placeholder, icon, iconColor, multiline, keyboardType, delay, editable = true,
}: {
  label: string; value: string; onChangeText: (t: string) => void;
  placeholder: string; icon: string; iconColor: string;
  multiline?: boolean; keyboardType?: any; delay?: number; editable?: boolean;
}) {
  const colors   = useColors();
  const [focused, setFocused] = useState(false);

  return (
    <Animated.View entering={FadeInDown.delay(delay ?? 0)} style={styles.fieldWrapper}>
      <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <View style={[
        styles.fieldContainer,
        { backgroundColor: colors.card, borderColor: focused ? "#6C63FF" : colors.border },
        focused && editable && { borderWidth: 1.5 },
        !editable && { opacity: 0.6 },
      ]}>
        <LinearGradient colors={[iconColor + "25", iconColor + "10"]} style={styles.fieldIcon}>
          <Feather name={icon as any} size={15} color={iconColor} />
        </LinearGradient>
        <TextInput
          style={[styles.fieldInput, { color: colors.foreground }, multiline && { minHeight: 80, textAlignVertical: "top" }]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          multiline={multiline}
          keyboardType={keyboardType ?? "default"}
          autoCapitalize="none"
          editable={editable}
        />
        {editable && value.length > 0 && !multiline && (
          <TouchableOpacity onPress={() => onChangeText("")}>
            <Feather name="x-circle" size={16} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}
        {!editable && (
          <Feather name="lock" size={14} color={colors.mutedForeground} />
        )}
      </View>
    </Animated.View>
  );
}

// ─── Goal pill ────────────────────────────────────────────────────────────────
function GoalPill({ text, selected, onPress }: { text: string; selected: boolean; onPress: () => void }) {
  const colors = useColors();
  const scale  = useSharedValue(1);
  const style  = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={style}>
      <TouchableOpacity
        onPressIn={() => { scale.value = withTiming(0.94, { duration: 100 }); }}
        onPressOut={() => { scale.value = withTiming(1, { duration: 100 }); }}
        onPress={() => { onPress(); }}
        activeOpacity={1}
        style={[
          styles.goalPill,
          selected
            ? { backgroundColor: "#6C63FF20", borderColor: "#6C63FF", borderWidth: 1.5 }
            : { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 0.5 },
        ]}
      >
        {selected && <Feather name="check" size={12} color="#6C63FF" />}
        <Text style={[styles.goalText, { color: selected ? "#6C63FF" : colors.mutedForeground }]}>{text}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function EditProfileScreen() {
  const colors  = useColors();
  const insets  = useSafeAreaInsets();
  const topPadding    = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const { profile, loading: profileLoading, updateProfile } = useProfile();

  const [name,           setName]           = useState("");
  const [username,       setUsername]       = useState("");
  const [email,          setEmail]          = useState("");
  const [bio,            setBio]            = useState("");
  const [location,       setLocation]       = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState("🧠");
  const [showAvatars,    setShowAvatars]    = useState(false);
  const [goals,          setGoals]          = useState<string[]>([]);
  const [saved,          setSaved]          = useState(false);
  const [isSaving,       setIsSaving]       = useState(false);
  const hydratedRef = useRef(false);

  // Pre-fill name and avatar from Supabase once the profile loads.
  useEffect(() => {
    if (profileLoading || hydratedRef.current) return;
    if (profile) {
      if (profile.display_name) setName(profile.display_name);
      if (profile.avatar_url)   setSelectedAvatar(profile.avatar_url);
    }
    hydratedRef.current = true;
  }, [profileLoading, profile]);

  // Fetch the auth email (read-only — cannot change from this screen).
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? "");
    });
  }, []);

  const saveScale  = useSharedValue(1);
  const saveStyle  = useAnimatedStyle(() => ({ transform: [{ scale: saveScale.value }] }));

  const toggleGoal = (goal: string) => {
    setGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Name required", "Please enter your name.");
      return;
    }
    setIsSaving(true);
    const result = await updateProfile({ display_name: name.trim(), avatar_url: selectedAvatar });
    setIsSaving(false);

    if (!result) {
      Alert.alert("Save failed", "Could not save your profile. Please try again.");
      return;
    }

    saveScale.value = withSequence(
      withTiming(0.93, { duration: 80 }),
      withTiming(1, { duration: 100 })
    );
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      router.back();
    }, 1200);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>

      {/* Header */}
      <LinearGradient
        colors={["#1A1838", "#201E42"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: topPadding + 12 }]}
      >
        <View style={styles.headerDecor1} />
        <View style={styles.headerDecor2} />

        <View style={styles.headerTop}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Feather name="arrow-left" size={20} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <Animated.View style={saveStyle}>
            <TouchableOpacity onPress={handleSave} style={styles.saveBtn} activeOpacity={0.85} disabled={isSaving}>
              {isSaving ? (
                <ActivityIndicator size="small" color="#6C63FF" />
              ) : saved ? (
                <Feather name="check" size={16} color="#6C63FF" />
              ) : (
                <Text style={styles.saveBtnText}>Save</Text>
              )}
            </TouchableOpacity>
          </Animated.View>
        </View>

        {/* Avatar section in header */}
        <Animated.View entering={FadeInDown.delay(80)} style={styles.avatarSection}>
          <TouchableOpacity
            style={styles.avatarWrapper}
            onPress={() => { setShowAvatars(!showAvatars); }}
            activeOpacity={0.85}
          >
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarEmoji}>{selectedAvatar}</Text>
            </View>
            <View style={styles.avatarEditBadge}>
              <Feather name="camera" size={12} color="#fff" />
            </View>
          </TouchableOpacity>
          <Text style={styles.avatarHint}>Tap to change avatar</Text>
        </Animated.View>
      </LinearGradient>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.body, { paddingBottom: bottomPadding + 100 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >

        {/* Avatar picker */}
        {showAvatars && (
          <Animated.View entering={FadeInDown} style={[styles.avatarPicker, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.pickerTitle, { color: colors.foreground }]}>Choose your avatar</Text>
            <View style={styles.avatarGrid}>
              {AVATARS.map((emoji) => (
                <TouchableOpacity
                  key={emoji}
                  style={[
                    styles.avatarOption,
                    selectedAvatar === emoji && { backgroundColor: "#6C63FF20", borderColor: "#6C63FF", borderWidth: 2 },
                    selectedAvatar !== emoji && { backgroundColor: colors.background, borderColor: colors.border, borderWidth: 1 },
                  ]}
                  onPress={() => {
                    setSelectedAvatar(emoji);
                    setShowAvatars(false);
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={{ fontSize: 28 }}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        )}

        {/* Personal Info */}
        <Animated.View entering={FadeInDown.delay(0)} style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Personal Info</Text>
        </Animated.View>

        <InputField label="Full Name" value={name} onChangeText={setName} placeholder="Your name" icon="user" iconColor="#6C63FF" delay={40} />
        <InputField label="Username" value={username} onChangeText={setUsername} placeholder="@username" icon="at-sign" iconColor="#7C3AED" delay={80} />
        <InputField label="Email" value={email} onChangeText={setEmail} placeholder="your@email.com" icon="mail" iconColor="#A78BFA" keyboardType="email-address" delay={120} editable={false} />
        <InputField label="Bio" value={bio} onChangeText={setBio} placeholder="Tell us a little about yourself..." icon="edit-3" iconColor="#8B5CF6" multiline delay={160} />
        <InputField label="Location" value={location} onChangeText={setLocation} placeholder="City, Country" icon="map-pin" iconColor="#6C63FF" delay={200} />

        {/* Wellness Goals */}
        <Animated.View entering={FadeInDown.delay(240)} style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Wellness Goals</Text>
          <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>Select all that apply</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(260)} style={styles.goalsGrid}>
          {MOODS_GOALS.map((goal) => (
            <GoalPill
              key={goal}
              text={goal}
              selected={goals.includes(goal)}
              onPress={() => toggleGoal(goal)}
            />
          ))}
        </Animated.View>

        {/* Notification preferences */}
        <Animated.View entering={FadeInDown.delay(320)} style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Check-in Time</Text>
          <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>When do you prefer to check in?</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(340)} style={styles.timeGrid}>
          {[
            { label: "Morning", time: "8:00 AM", emoji: "🌅" },
            { label: "Afternoon", time: "2:00 PM", emoji: "☀️" },
            { label: "Evening", time: "7:00 PM", emoji: "🌆" },
            { label: "Night", time: "10:00 PM", emoji: "🌙" },
          ].map((item) => {
            const [selected, setSelected] = useState(item.label === "Evening");
            return (
              <TouchableOpacity
                key={item.label}
                style={[
                  styles.timeCard,
                  { backgroundColor: colors.card, borderColor: selected ? "#6C63FF" : colors.border },
                  selected && { borderWidth: 1.5, backgroundColor: "#6C63FF12" },
                ]}
                onPress={() => { setSelected(!selected); }}
                activeOpacity={0.85}
              >
                <Text style={{ fontSize: 24, marginBottom: 6 }}>{item.emoji}</Text>
                <Text style={[styles.timeLabel, { color: selected ? "#6C63FF" : colors.foreground }]}>{item.label}</Text>
                <Text style={[styles.timeValue, { color: selected ? "#6C63FF" : colors.mutedForeground }]}>{item.time}</Text>
                {selected && (
                  <View style={styles.timeCheck}>
                    <Feather name="check" size={10} color="#fff" />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </Animated.View>

        {/* Danger zone */}
        <Animated.View entering={FadeInDown.delay(400)} style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: "#EF4444" }]}>Danger Zone</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(420)} style={[styles.dangerCard, { borderColor: "#EF444425", backgroundColor: "#EF444408" }]}>
          <View style={styles.dangerRow}>
            <View>
              <Text style={styles.dangerLabel}>Reset all data</Text>
              <Text style={styles.dangerHint}>Clear all mood entries and history</Text>
            </View>
            <TouchableOpacity
              style={styles.dangerBtn}
              onPress={() => {
                Alert.alert(
                  "Reset All Data",
                  "This will permanently delete all your mood entries and history. This cannot be undone.",
                  [
                    { text: "Cancel", style: "cancel" },
                    { text: "Reset", style: "destructive", onPress: () => {} },
                  ]
                );
              }}
            >
              <Text style={styles.dangerBtnText}>Reset</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Save button */}
        <Animated.View entering={FadeInUp.delay(460)} style={styles.saveWrapper}>
          <Animated.View style={saveStyle}>
            <TouchableOpacity onPress={handleSave} activeOpacity={0.88} style={styles.saveBigWrapper} disabled={isSaving}>
              <LinearGradient
                colors={saved ? ["#22C55E", "#16A34A"] : ["#6C63FF", "#8B5CF6"]}
                style={styles.saveBigBtn}
              >
                {isSaving ? (
                  <ActivityIndicator color="#fff" />
                ) : saved ? (
                  <>
                    <Feather name="check" size={20} color="#fff" />
                    <Text style={styles.saveBigText}>Saved!</Text>
                  </>
                ) : (
                  <>
                    <Feather name="save" size={20} color="#fff" />
                    <Text style={styles.saveBigText}>Save Changes</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          <TouchableOpacity onPress={() => router.back()} style={styles.cancelBtn}>
            <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>Cancel</Text>
          </TouchableOpacity>
        </Animated.View>

      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 28,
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
    bottom: -30,
    left: 40,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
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
  headerTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  saveBtn: {
    backgroundColor: "#fff",
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 20,
    minWidth: 60,
    alignItems: "center",
  },
  saveBtnText: {
    color: "#6C63FF",
    fontSize: 14,
    fontWeight: "800",
  },
  avatarSection: {
    alignItems: "center",
    gap: 10,
  },
  avatarWrapper: {
    position: "relative",
  },
  avatarCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.4)",
  },
  avatarEmoji: { fontSize: 48 },
  avatarEditBadge: {
    position: "absolute",
    bottom: 4,
    right: 4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#6C63FF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  avatarHint: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 13,
    fontWeight: "500",
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  avatarPicker: {
    borderRadius: 22,
    borderWidth: 0.5,
    padding: 20,
    marginBottom: 20,
  },
  pickerTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 14,
    letterSpacing: -0.3,
  },
  avatarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  avatarOption: {
    width: (SCREEN_WIDTH - 40 - 20 - 10 * 5) / 6,
    aspectRatio: 1,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionHeader: {
    marginTop: 24,
    marginBottom: 12,
    gap: 3,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1.2,
  },
  sectionSub: {
    fontSize: 12,
    fontWeight: "400",
  },
  fieldWrapper: { marginBottom: 12 },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.3,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  fieldContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 16,
    borderWidth: 0.5,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  fieldIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  fieldInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 12,
  },
  goalsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  goalPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 22,
  },
  goalText: { fontSize: 13, fontWeight: "600" },
  timeGrid: {
    flexDirection: "row",
    gap: 10,
  },
  timeCard: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 0.5,
    padding: 14,
    alignItems: "center",
    position: "relative",
  },
  timeLabel: { fontSize: 12, fontWeight: "700", marginBottom: 2 },
  timeValue: { fontSize: 11 },
  timeCheck: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#6C63FF",
    alignItems: "center",
    justifyContent: "center",
  },
  dangerCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
  },
  dangerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dangerLabel: { fontSize: 15, fontWeight: "600", color: "#EF4444", marginBottom: 2 },
  dangerHint: { fontSize: 12, color: "#EF444480" },
  dangerBtn: {
    backgroundColor: "#EF444415",
    borderWidth: 1,
    borderColor: "#EF444430",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 14,
  },
  dangerBtnText: { color: "#EF4444", fontSize: 13, fontWeight: "700" },
  saveWrapper: {
    marginTop: 28,
    gap: 12,
    alignItems: "center",
  },
  saveBigWrapper: {
    width: SCREEN_WIDTH - 40,
    borderRadius: 26,
    overflow: "hidden",
  },
  saveBigBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
  },
  saveBigText: { color: "#fff", fontSize: 17, fontWeight: "800", letterSpacing: -0.3 },
  cancelBtn: { paddingVertical: 10 },
  cancelText: { fontSize: 15, fontWeight: "500" },
});
