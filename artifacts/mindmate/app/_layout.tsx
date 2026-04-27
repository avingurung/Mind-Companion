import AsyncStorage from "@react-native-async-storage/async-storage";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { MoodProvider } from "@/context/MoodContext";
SplashScreen.preventAutoHideAsync();
const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: "#171525" },
        statusBarStyle: "light",
        statusBarTranslucent: false,
        statusBarColor: "#171525",
        statusBarBackgroundColor: "#171525",
        detachPreviousScreen: false,
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="login"        options={{ animation: "fade" }} />
      <Stack.Screen name="signup"       options={{ animation: "slide_from_right" }} />
      <Stack.Screen name="welcome"      options={{ animation: "fade" }} />
      <Stack.Screen name="(tabs)" options={{ animation: "fade" }} />
      <Stack.Screen name="edit-profile" options={{ animation: "slide_from_right" }} />
      <Stack.Screen name="settings-pages" options={{ animation: "slide_from_right" }} />
      <Stack.Screen name="settings"     options={{ animation: "slide_from_right" }} />
      <Stack.Screen name="notifications" options={{ animation: "slide_from_right" }} />
      <Stack.Screen name="sleep"        options={{ animation: "slide_from_right" }} />
      <Stack.Screen name="journal"      options={{ animation: "slide_from_right" }} />
      <Stack.Screen name="checkin"   options={{ presentation: "modal", animation: "slide_from_bottom" }} />
      <Stack.Screen name="breathing" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
      <Stack.Screen name="body-scan"  options={{ presentation: "modal", animation: "slide_from_bottom" }} />
      <Stack.Screen name="gratitude" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
      <Stack.Screen name="relaxation" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
    </Stack>
  );
}

export default function RootLayout() {
  useEffect(() => {
    // Hide splash once layout is ready; the index screen handles routing
    SplashScreen.hideAsync();
  }, []);

  return (
    <SafeAreaProvider style={{ backgroundColor: "#171525" }}>
      <StatusBar style="light" backgroundColor="#171525" translucent={false} />
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <MoodProvider>
            <GestureHandlerRootView style={{ flex: 1, backgroundColor: "#171525" }}>
              <RootLayoutNav />
            </GestureHandlerRootView>
          </MoodProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
