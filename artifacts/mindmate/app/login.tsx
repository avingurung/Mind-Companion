import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { router } from "expo-router";
import { supabase } from "@/lib/supabase";
import { useTheme } from "@/hooks/useColors";
import { Button, IconButton } from "@/components/ui";

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { radius, typography } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Missing Fields", "Please enter your email and password.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (error) {
      Alert.alert("Sign In Failed", error.message);
      return;
    }
    router.replace("/(tabs)");
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#0F0E1A" }}>
      <LinearGradient
        colors={["#0F0E1A", "#171525", "#1A1838", "#201E42"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Decorative blobs — intentional glass-screen aesthetic */}
      <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
        <View style={styles.blob1} />
        <View style={styles.blob2} />
        <View style={styles.blob3} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={[
            styles.container,
            { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 40 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo */}
          <Animated.View entering={FadeInDown.delay(0)} style={styles.logoWrap}>
            <View style={styles.logoRing}>
              <View style={styles.logoInner}>
                <Text style={styles.logoEmoji}>🧠</Text>
              </View>
            </View>
            <Text style={[typography.textPresets.h2, styles.appName]}>MindMate</Text>
            <Text style={[typography.textPresets.bodySmall, styles.appTagline]}>
              Your daily mental wellness companion
            </Text>
          </Animated.View>

          {/* Glass card */}
          <Animated.View entering={FadeInDown.delay(100)} style={[styles.card, { borderRadius: radius["3xl"] }]}>
            <Text style={[typography.textPresets.h3, styles.cardTitle]}>Welcome back</Text>
            <Text style={[typography.textPresets.bodySmall, styles.cardSubtitle]}>
              Sign in to continue your journey
            </Text>

            {/* Email */}
            <View style={styles.inputGroup}>
              <Text style={[typography.textPresets.label, styles.inputLabel]}>Email</Text>
              <View style={[styles.inputWrap, { borderRadius: radius.input }]}>
                <Feather name="mail" size={16} color="#A78BFA" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="you@example.com"
                  placeholderTextColor="#6B5B9E"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>

            {/* Password */}
            <View style={styles.inputGroup}>
              <Text style={[typography.textPresets.label, styles.inputLabel]}>Password</Text>
              <View style={[styles.inputWrap, { borderRadius: radius.input }]}>
                <Feather name="lock" size={16} color="#A78BFA" style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="••••••••"
                  placeholderTextColor="#6B5B9E"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <IconButton
                  icon={<Feather name={showPassword ? "eye-off" : "eye"} size={16} color="#A78BFA" />}
                  onPress={() => setShowPassword((v) => !v)}
                  variant="ghost"
                  size="sm"
                  accessibilityLabel={showPassword ? "Hide password" : "Show password"}
                />
              </View>
            </View>

            {/* Forgot */}
            <View style={styles.forgotWrap}>
              <Button label="Forgot password?" onPress={() => {}} variant="link" size="sm" />
            </View>

            {/* Sign In CTA */}
            <Button
              label="Sign In"
              onPress={handleLogin}
              variant="primary"
              size="lg"
              loading={loading}
              fullWidth
              rightIcon={!loading ? <Feather name="arrow-right" size={18} color="#fff" /> : undefined}
            />

            {/* Divider */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={[typography.textPresets.caption, styles.dividerText]}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Social — one-off element, kept as-is */}
            <View style={styles.socialRow}>
              <TouchableOpacity
                style={[styles.socialBtn, { borderRadius: radius.input }]}
                onPress={() => {}}
              >
                <Text style={styles.socialIcon}>G</Text>
                <Text style={[typography.textPresets.label, styles.socialLabel]}>Google</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Sign up link */}
          <Animated.View entering={FadeInUp.delay(200)} style={styles.signupRow}>
            <Text style={[typography.textPresets.bodySmall, styles.signupText]}>
              Don't have an account?{" "}
            </Text>
            <Button label="Sign Up" onPress={() => router.push("/signup")} variant="link" size="sm" />
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    alignItems: "center",
  },
  // Glass-screen blobs — rgba values are intentional, not theme tokens
  blob1: {
    position: "absolute",
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "rgba(108,99,255,0.18)",
    top: -80,
    right: -80,
  },
  blob2: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(167,139,250,0.12)",
    bottom: 60,
    left: -60,
  },
  blob3: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(124,58,237,0.15)",
    top: "40%",
    right: -30,
  },
  logoWrap: { alignItems: "center", marginBottom: 32 },
  logoRing: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.25)",
  },
  logoInner: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: "rgba(255,255,255,0.95)",
    alignItems: "center",
    justifyContent: "center",
  },
  logoEmoji: { fontSize: 36 },
  // Glass-screen text: color kept as literal white; size/weight come from typography preset
  appName: { color: "#fff", letterSpacing: -0.8, marginBottom: 6 },
  appTagline: { color: "rgba(255,255,255,0.55)", textAlign: "center" },
  // Glass card — rgba bg/border intentional for this screen's aesthetic
  card: {
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    padding: 24,
    marginBottom: 20,
  },
  cardTitle: { color: "#fff", letterSpacing: -0.5, marginBottom: 4 },
  cardSubtitle: { color: "rgba(255,255,255,0.5)", marginBottom: 24 },
  inputGroup: { marginBottom: 16 },
  inputLabel: { color: "rgba(255,255,255,0.7)", marginBottom: 8, letterSpacing: 0.2 },
  // Glass input — rgba bg/border intentional; height/radius come from theme tokens at render
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.25)",
    paddingHorizontal: 14,
    height: 52,
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, color: "#fff", fontSize: 15, fontWeight: "500" },
  forgotWrap: { alignSelf: "flex-end", marginBottom: 22, marginTop: -4 },
  divider: { flexDirection: "row", alignItems: "center", marginVertical: 22, gap: 12 },
  dividerLine: { flex: 1, height: 1, backgroundColor: "rgba(255,255,255,0.1)" },
  dividerText: { color: "rgba(255,255,255,0.35)" },
  socialRow: { flexDirection: "row", gap: 12 },
  socialBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    paddingVertical: 13,
  },
  socialIcon: { color: "#fff", fontSize: 16, fontWeight: "800" },
  socialLabel: { color: "rgba(255,255,255,0.8)" },
  signupRow: { flexDirection: "row", alignItems: "center" },
  signupText: { color: "rgba(255,255,255,0.45)" },
});
