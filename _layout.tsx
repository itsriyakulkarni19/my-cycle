import React from "react";
import { Tabs } from "expo-router";
import { House, CalendarDays, ChartNoAxesCombined, BookHeart, Settings } from "lucide-react-native";
import { theme } from "@/constants/theme";

export default function TabLayout() {
  return <Tabs screenOptions={{
    headerShown: false,
    tabBarActiveTintColor: theme.colors.wine,
    tabBarInactiveTintColor: theme.colors.muted,
    tabBarStyle: {
      backgroundColor: theme.colors.paper, borderTopColor: theme.colors.line,
      height: 66, paddingTop: 8, paddingBottom: 8,
    },
    tabBarLabelStyle: { fontSize: 10, fontWeight: "600" },
  }}>
    <Tabs.Screen name="index" options={{ title: "Home", tabBarIcon: ({ color, size }) => <House color={color} size={size} /> }} />
    <Tabs.Screen name="calendar" options={{ title: "Calendar", tabBarIcon: ({ color, size }) => <CalendarDays color={color} size={size} /> }} />
    <Tabs.Screen name="insights" options={{ title: "Insights", tabBarIcon: ({ color, size }) => <ChartNoAxesCombined color={color} size={size} /> }} />
    <Tabs.Screen name="journal" options={{ title: "Journal", tabBarIcon: ({ color, size }) => <BookHeart color={color} size={size} /> }} />
    <Tabs.Screen name="settings" options={{ title: "Settings", tabBarIcon: ({ color, size }) => <Settings color={color} size={size} /> }} />
  </Tabs>;
}
