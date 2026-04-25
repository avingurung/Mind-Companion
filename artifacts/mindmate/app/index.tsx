import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { Redirect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ONBOARDING_KEY = "mindmate_onboarded";
const AUTH_KEY = "mindmate_logged_in";

export default function Index() {
  const [target, setTarget] = useState<"welcome" | "/(tabs)" | "/login" | null>(null);

  useEffect(() => {
    (async () => {
      const onboarded = await AsyncStorage.getItem(ONBOARDING_KEY);
      if (!onboarded) {
        setTarget("welcome");
        return;
      }
      const loggedIn = await AsyncStorage.getItem(AUTH_KEY);
      setTarget(loggedIn ? "/(tabs)" : "/login");
    })();
  }, []);

  if (target === null) {
    return <View style={{ flex: 1, backgroundColor: "#F5F3FF" }} />;
  }

  return <Redirect href={target as any} />;
}
