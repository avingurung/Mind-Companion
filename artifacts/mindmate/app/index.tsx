import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { Redirect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ONBOARDING_KEY = "mindmate_onboarded";

export default function Index() {
  const [target, setTarget] = useState<"welcome" | "/(tabs)" | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(ONBOARDING_KEY).then((val) => {
      setTarget(val ? "/(tabs)" : "welcome");
    });
  }, []);

  // Hold until we know where to go (splash screen keeps it invisible)
  if (target === null) {
    return <View style={{ flex: 1, backgroundColor: "#F5F3FF" }} />;
  }

  return <Redirect href={target as any} />;
}
