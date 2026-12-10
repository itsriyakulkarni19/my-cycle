import React, { useState } from "react";
import { Alert } from "react-native";
import { router } from "expo-router";
import { Screen } from "@/components/Screen";
import { Button, Field, Heading } from "@/components/UI";
import { addJournalEntry, useDatabase } from "@/database/db";
import { todayISO } from "@/utils/dates";

export default function NewJournalEntry() {
  const { db } = useDatabase();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const save = async () => {
    if (!db) return;
    if (!title.trim() || !body.trim()) {
      Alert.alert("A little more to add", "Please enter a title and your entry."); return;
    }
    await addJournalEntry(db, { entryDate: todayISO(), title: title.trim(), body: body.trim() });
    router.back();
  };
  return <Screen>
    <Heading eyebrow="YOUR JOURNAL" title="Put it into words." subtitle="This entry stays in your local My Cycle database." />
    <Field label="Entry title" value={title} onChangeText={setTitle} placeholder="A thought for today…" />
    <Field label="Your entry" value={body} onChangeText={setBody} multiline placeholder="Start wherever you are…" />
    <Button title="Save entry" onPress={save} />
    <Button title="Cancel" onPress={() => router.back()} secondary />
  </Screen>;
}
