import React from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { DatabaseProvider } from "@/database/db";
import { theme } from "@/constants/theme";

export default function RootLayout() {
  return (
    <DatabaseProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.colors.ivory },
        animation: "fade",
      }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="log" options={{ presentation: "modal" }} />
        <Stack.Screen name="journal-new" options={{ presentation: "modal" }} />
      </Stack>
    </DatabaseProvider>
  );
}
