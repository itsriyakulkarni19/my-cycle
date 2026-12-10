import React, { useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "@/components/Screen";
import { Button, Card, Field, Heading, Label, Pill } from "@/components/UI";
import { addPeriod, getPeriods, saveDailyLog, useDatabase } from "@/database/db";
import { todayISO, parseISODate, toISODate } from "@/utils/dates";
import { theme } from "@/constants/theme";

const symptomOptions = ["Cramps", "Headache", "Bloating", "Fatigue", "Tenderness", "Acne", "Nausea"];
const moods = ["Calm", "Happy", "Low", "Anxious", "Irritable", "Emotional", "Focused"];

export default function LogScreen() {
  const { db } = useDatabase();
  const [startDate, setStartDate] = useState(todayISO());
  const [endDate, setEndDate] = useState("");
  const [periodMode, setPeriodMode] = useState(true);
  const [mood, setMood] = useState("");
  const [energy, setEnergy] = useState(3);
  const [sleep, setSleep] = useState("8");
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [note, setNote] = useState("");

  const save = async () => {
    if (!db) return;
    const validDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(parseISODate(v).getTime()) && toISODate(parseISODate(v)) === v;
    if (periodMode) {
      if (!validDate(startDate) || (endDate && !validDate(endDate))) {
        Alert.alert("Check the date", "Use YYYY-MM-DD format, for example 2026-12-10."); return;
      }
      if (endDate && endDate < startDate) {
        Alert.alert("Check the dates", "The end date cannot be before the start date."); return;
      }
      const existing = await getPeriods(db);
      if (existing.some(p => p.startDate === startDate)) {
        Alert.alert("Already recorded", "A period start is already saved for this date."); return;
      }
      await addPeriod(db, startDate, endDate || null);
    }
    if (mood || symptoms.length || note.trim() || sleep.trim()) {
      const hours = sleep.trim() ? Number(sleep) : null;
      if (hours !== null && (!Number.isFinite(hours) || hours < 0 || hours > 24)) {
        Alert.alert("Check sleep hours", "Enter a number from 0 to 24."); return;
      }
      await saveDailyLog(db, {
        logDate: todayISO(), mood: mood || null, energy,
        sleepHours: hours, symptoms, note: note.trim() || null,
      });
    }
    Alert.alert("Saved", "Your information has been saved on this device.", [{ text: "Done", onPress: () => router.back() }]);
  };

  return <Screen>
    <Heading eyebrow="YOUR DAILY RECORD" title="Make a note of today." subtitle="Only record what feels useful. You can leave any section blank." />
    <Card>
      <Label>What would you like to record?</Label>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        <Pill label="Period dates" selected={periodMode} onPress={() => setPeriodMode(true)} />
        <Pill label="Daily check-in only" selected={!periodMode} onPress={() => setPeriodMode(false)} />
      </View>
      {periodMode && <>
        <Text style={{ color: theme.colors.muted, fontSize: 12 }}>Enter dates in YYYY-MM-DD format.</Text>
        <Field label="Period start date" value={startDate} onChangeText={setStartDate} placeholder="2026-12-10" />
        <Field label="End date (optional)" value={endDate} onChangeText={setEndDate} placeholder="YYYY-MM-DD" />
        <Text style={{ color: theme.colors.muted, fontSize: 11 }}>Leave the end date blank if your period is still ongoing.</Text>
      </>}
    </Card>
    <Card>
      <Label>How are you feeling?</Label>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {moods.map(m => <Pill key={m} label={m} selected={mood === m} onPress={() => setMood(mood === m ? "" : m)} />)}
      </View>
    </Card>
    <Card>
      <Label>Symptoms (optional)</Label>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {symptomOptions.map(s => <Pill key={s} label={s} selected={symptoms.includes(s)} onPress={() => setSymptoms(old => old.includes(s) ? old.filter(x => x !== s) : [...old, s])} />)}
      </View>
    </Card>
    <Card>
      <Label>Energy level: {energy}/5</Label>
      <View style={{ flexDirection: "row", gap: 8 }}>
        {[1,2,3,4,5].map(n => <Pill key={n} label={String(n)} selected={energy === n} onPress={() => setEnergy(n)} />)}
      </View>
      <Field label="Sleep (hours)" value={sleep} onChangeText={setSleep} keyboardType="decimal-pad" />
      <Field label="A note to yourself" value={note} onChangeText={setNote} multiline placeholder="Anything you'd like to remember…" />
    </Card>
    <Button title="Save my record" onPress={save} />
    <Button title="Cancel" secondary onPress={() => router.back()} />
  </Screen>;
}
