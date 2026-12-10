import React from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { Redirect } from "expo-router";
import { useDatabase } from "@/database/db";
import { theme } from "@/constants/theme";

export default function Index() {
  const { ready, error } = useDatabase();
  if (error) return <View style={{ flex: 1, justifyContent: "center", padding: 24, backgroundColor: theme.colors.ivory }}>
    <Text style={{ color: theme.colors.wine, fontSize: 20, fontWeight: "700" }}>My Cycle could not open its private database.</Text>
    <Text style={{ color: theme.colors.muted, marginTop: 10 }}>{error}</Text>
  </View>;
  if (!ready) return <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: theme.colors.ivory }}>
    <ActivityIndicator color={theme.colors.wine} />
    <Text style={{ marginTop: 12, color: theme.colors.wine }}>Preparing your private space…</Text>
  </View>;
  return <Redirect href="/(tabs)" />;
}
