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
      const [onboarded, loggedIn] = await AsyncStorage.multiGet([ONBOARDING_KEY, AUTH_KEY]);
      if (onboarded[1] !== "true") {
        setTarget("welcome");
      } else if (loggedIn[1] !== "true") {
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
