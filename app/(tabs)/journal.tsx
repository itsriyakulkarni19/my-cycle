import React, { useCallback, useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Plus, Trash2 } from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { Button, Card, Heading } from "@/components/UI";
import { deleteJournalEntry, getJournalEntries, useDatabase } from "@/database/db";
import { formatDate } from "@/utils/dates";
import { theme } from "@/constants/theme";
import type { JournalEntry } from "@/types";

export default function JournalScreen() {
  const { db } = useDatabase();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const refresh = useCallback(() => { if (db) getJournalEntries(db).then(setEntries); }, [db]);
  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));
  const remove = (id: number) => Alert.alert("Delete entry?", "This cannot be undone.", [
    { text: "Cancel", style: "cancel" },
    { text: "Delete", style: "destructive", onPress: async () => { if (db) { await deleteJournalEntry(db, id); refresh(); } } },
  ]);
  return <Screen>
    <Heading eyebrow="A SPACE OF YOUR OWN" title="Dear diary." subtitle="Keep the thoughts, notes and little things you want to remember." />
    <Button title="＋  Write a new entry" onPress={() => router.push("/journal-new")} />
    {entries.length ? entries.map(e => <Card key={e.id}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ color: theme.colors.muted, fontSize: 11 }}>{formatDate(e.entryDate)}</Text>
        <Pressable onPress={() => remove(e.id)}><Trash2 size={16} color={theme.colors.muted} /></Pressable>
      </View>
      <Text style={{ color: theme.colors.wine, fontSize: 17, fontWeight: "700" }}>{e.title}</Text>
      <Text style={{ color: theme.colors.ink, fontSize: 13, lineHeight: 20 }}>{e.body}</Text>
    </Card>) : <Card>
      <Text style={{ color: theme.colors.wine, fontWeight: "700" }}>A blank page, full of possibility.</Text>
      <Text style={{ color: theme.colors.muted, fontSize: 13 }}>Your journal entries will appear here.</Text>
    </Card>}
  </Screen>;
}
