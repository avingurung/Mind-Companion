import AsyncStorage from "@react-native-async-storage/async-storage";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { MoodProvider } from "@/context/MoodContext";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <Stack>
      {/* Entry point — checks onboarding status and redirects */}
      <Stack.Screen name="index" options={{ headerShown: false }} />

      {/* Onboarding */}
      <Stack.Screen
        name="welcome"
        options={{ headerShown: false, animation: "fade" }}
      />

      {/* Main app */}
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

      {/* Settings sub-pages */}
      <Stack.Screen
        name="settings-pages"
        options={{ headerShown: false, animation: "slide_from_right" }}
      />

      {/* Sleep tracker */}
      <Stack.Screen
        name="sleep"
        options={{ headerShown: false, animation: "slide_from_right" }}
      />

      {/* Journal */}
      <Stack.Screen
        name="journal"
        options={{ headerShown: false, animation: "slide_from_right" }}
      />

      {/* Modals */}
      <Stack.Screen
        name="checkin"
        options={{
          headerShown: false,
          presentation: "modal",
          animation: "slide_from_bottom",
        }}
      />
      <Stack.Screen
        name="breathing"
        options={{
          headerShown: false,
          presentation: "modal",
          animation: "slide_from_bottom",
        }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  useEffect(() => {
    // Hide splash once layout is ready; the index screen handles routing
    SplashScreen.hideAsync();
  }, []);

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <MoodProvider>
            <GestureHandlerRootView>
              <KeyboardProvider>
                <RootLayoutNav />
              </KeyboardProvider>
            </GestureHandlerRootView>
          </MoodProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
