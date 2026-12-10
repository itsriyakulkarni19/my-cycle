import React from "react";
import { Alert, Share, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { Button, Card, Heading } from "@/components/UI";
import { deleteAllData, exportAllData, useDatabase } from "@/database/db";
import { theme } from "@/constants/theme";

export default function SettingsScreen() {
  const { db } = useDatabase();
  const exportData = async () => {
    if (!db) return;
    const data = await exportAllData(db);
    await Share.share({ title: "My Cycle data export", message: JSON.stringify(data, null, 2) });
  };
  const erase = () => Alert.alert(
    "Delete all My Cycle data?",
    "This permanently deletes your period records, daily logs and journal entries from this device.",
    [
      { text: "Cancel", style: "cancel" },
      { text: "Delete everything", style: "destructive", onPress: async () => {
        if (db) { await deleteAllData(db); Alert.alert("Data deleted", "Your local records have been deleted."); }
      }},
    ]
  );
  return <Screen>
    <Heading eyebrow="YOUR SPACE" title="Settings." subtitle="Your data belongs to you. Choose what you keep." />
    <Card>
      <Text style={{ color: theme.colors.wine, fontSize: 16, fontWeight: "700" }}>Privacy by design</Text>
      <Text style={{ color: theme.colors.muted, fontSize: 13, lineHeight: 20 }}>
        My Cycle currently works locally on this device. It does not require an account or send your cycle records to a server.
      </Text>
    </Card>
    <Card>
      <Text style={{ color: theme.colors.wine, fontWeight: "700" }}>Your data</Text>
      <Button title="Export my records" onPress={exportData} secondary />
      <Button title="Delete all local records" onPress={erase} secondary />
    </Card>
    <Card>
      <Text style={{ color: theme.colors.wine, fontWeight: "700" }}>About My Cycle</Text>
      <Text style={{ color: theme.colors.muted, fontSize: 12 }}>Version 1.0.0 · Portfolio MVP</Text>
      <Text style={{ color: theme.colors.muted, fontSize: 12, lineHeight: 18 }}>
        My Cycle is a personal tracking tool, not a medical device. Estimates are not a substitute for professional medical advice.
      </Text>
    </Card>
  </Screen>;
}
