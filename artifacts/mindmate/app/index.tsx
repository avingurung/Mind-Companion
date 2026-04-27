import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { Redirect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "@/lib/supabase";

const ONBOARDING_KEY = "mindmate_onboarded";

export default function Index() {
  const [target, setTarget] = useState<"welcome" | "/(tabs)" | "/login" | null>(null);

  useEffect(() => {
    (async () => {
      const [onboarding, session] = await Promise.all([
        AsyncStorage.getItem(ONBOARDING_KEY),
        supabase.auth.getSession(),
      ]);
      if (onboarding !== "true") {
        setTarget("welcome");
      } else if (!session.data.session) {
        setTarget("/login");
      } else {
        setTarget("/(tabs)");
      }
    })();
  }, []);

  if (target === null) {
    return <View style={{ flex: 1, backgroundColor: "#171525" }} />;
  }

  return <Redirect href={target as any} />;
}
