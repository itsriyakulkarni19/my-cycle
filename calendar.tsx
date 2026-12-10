import React, { useCallback, useState } from "react";
import { Text, View, Pressable } from "react-native";
import { useFocusEffect } from "expo-router";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { Card, Heading } from "@/components/UI";
import { getPeriods, useDatabase } from "@/database/db";
import { monthLabel, toISODate, addDays, formatDate } from "@/utils/dates";
import { theme } from "@/constants/theme";
import type { Period } from "@/types";

export default function CalendarScreen() {
  const { db } = useDatabase();
  const [periods, setPeriods] = useState<Period[]>([]);
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  useFocusEffect(useCallback(() => { if (db) getPeriods(db).then(setPeriods); }, [db]));
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7;
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = [...Array(offset).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)];
  const isPeriod = (date: string) => periods.some(p => {
    const end = p.endDate || p.startDate;
    return date >= p.startDate && date <= end;
  });
  return <Screen>
    <Heading eyebrow="YOUR HISTORY" title="Your calendar." subtitle="A simple view of the dates you've recorded." />
    <Card>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Pressable onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><ChevronLeft color={theme.colors.wine} /></Pressable>
        <Text style={{ color: theme.colors.wine, fontSize: 17, fontWeight: "700" }}>{monthLabel(month)}</Text>
        <Pressable onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><ChevronRight color={theme.colors.wine} /></Pressable>
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-around", marginTop: 14 }}>
        {["M","T","W","T","F","S","S"].map((d, i) => <Text key={i} style={{ color: theme.colors.muted, width: "12%", textAlign: "center", fontWeight: "700" }}>{d}</Text>)}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 12 }}>
        {cells.map((day, i) => {
          if (!day) return <View key={`blank-${i}`} style={{ width: "14.28%", height: 46 }} />;
          const date = toISODate(new Date(month.getFullYear(), month.getMonth(), day));
          const selected = isPeriod(date);
          return <View key={date} style={{ width: "14.28%", height: 46, alignItems: "center", justifyContent: "center" }}>
            <View style={{ width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center", backgroundColor: selected ? theme.colors.wine : "transparent" }}>
              <Text style={{ color: selected ? theme.colors.white : theme.colors.ink, fontWeight: selected ? "800" : "500" }}>{day}</Text>
            </View>
          </View>;
        })}
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 7, marginTop: 8 }}>
        <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: theme.colors.wine }} />
        <Text style={{ color: theme.colors.muted, fontSize: 11 }}>Recorded period dates</Text>
      </View>
    </Card>
    <Heading title="Recorded periods" />
    {periods.length ? periods.map(p => <Card key={p.id}>
      <Text style={{ color: theme.colors.wine, fontWeight: "700" }}>{formatDate(p.startDate)}</Text>
      <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{p.endDate ? `Through ${formatDate(p.endDate)}` : "End date not recorded"}</Text>
    </Card>) : <Card><Text style={{ color: theme.colors.muted }}>Your saved period dates will appear here.</Text></Card>}
  </Screen>;
}
