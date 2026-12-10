import React, { useCallback, useState } from "react";
import { Text, View, Pressable, Alert } from "react-native";
import { useFocusEffect, router } from "expo-router";
import { ArrowUpRight, Plus, Sparkles } from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { Button, Card, Heading } from "@/components/UI";
import { useDatabase, getPeriods, getDailyLogs } from "@/database/db";
import { calculateInsights } from "@/utils/cycle";
import { formatDate, todayISO } from "@/utils/dates";
import { theme } from "@/constants/theme";
import type { Period, DailyLog } from "@/types";

export default function HomeScreen() {
  const { db } = useDatabase();
  const [periods, setPeriods] = useState<Period[]>([]);
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const refresh = useCallback(async () => {
    if (!db) return;
    setPeriods(await getPeriods(db));
    setLogs(await getDailyLogs(db));
  }, [db]);
  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));
  const sorted = [...periods].sort((a, b) => b.startDate.localeCompare(a.startDate));
  const latest = sorted[0];
  const insights = calculateInsights(periods);
  const todayLog = logs.find((l) => l.logDate === todayISO());

  return <Screen>
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
      <View>
        <Text style={{ color: theme.colors.gold, fontSize: 10, fontWeight: "800", letterSpacing: 2 }}>F L O U R I S H</Text>
        <Text style={{ color: theme.colors.wine, fontSize: 13, marginTop: 4 }}>YOUR PERSONAL WELLNESS SPACE</Text>
      </View>
      <Sparkles color={theme.colors.gold} size={22} />
    </View>

    <Heading title="A little more in tune." subtitle="A gentle place to notice your patterns and check in with yourself." />

    <Card style={{ backgroundColor: theme.colors.wine, borderColor: theme.colors.wine, padding: 22 }}>
      <Text style={{ color: theme.colors.rose, fontSize: 10, letterSpacing: 1.8, fontWeight: "800" }}>YOUR CYCLE</Text>
      {latest ? <>
        <Text style={{ color: theme.colors.white, fontSize: 34, fontWeight: "700", marginTop: 8 }}>
          {Math.max(1, Math.floor((new Date(todayISO()).getTime() - new Date(`${latest.startDate}T12:00:00`).getTime()) / 86400000) + 1)}
        </Text>
        <Text style={{ color: theme.colors.rose, fontSize: 14 }}>Day of your recorded cycle</Text>
        <View style={{ height: 1, backgroundColor: "#72545F", marginVertical: 16 }} />
        <Text style={{ color: theme.colors.white, fontSize: 13 }}>
          Last recorded start: {formatDate(latest.startDate)}
        </Text>
        <Text style={{ color: theme.colors.rose, fontSize: 12, marginTop: 5 }}>
          {insights.enoughHistory && insights.nextPeriodEstimate
            ? `Estimated next period: ${formatDate(insights.nextPeriodEstimate)}`
            : "Add more cycle history to see a personal estimate."}
        </Text>
      </> : <>
        <Text style={{ color: theme.colors.white, fontSize: 22, fontWeight: "700", marginTop: 10 }}>Your story starts here.</Text>
        <Text style={{ color: theme.colors.rose, fontSize: 13, lineHeight: 20, marginTop: 7 }}>
          Record your first period date to begin building your personal cycle history.
        </Text>
      </>}
      <Pressable onPress={() => router.push("/log")} style={{ backgroundColor: theme.colors.ivory, borderRadius: 13, padding: 13, marginTop: 18, flexDirection: "row", justifyContent: "center", gap: 8 }}>
        <Plus size={17} color={theme.colors.wine} />
        <Text style={{ color: theme.colors.wine, fontWeight: "700" }}>{latest ? "Log an update" : "Log your period"}</Text>
      </Pressable>
    </Card>

    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
      <Text style={{ color: theme.colors.wine, fontSize: 18, fontWeight: "700" }}>Today's check-in</Text>
      <Pressable onPress={() => router.push("/log")}><Text style={{ color: theme.colors.gold, fontWeight: "700" }}> {todayLog ? "Edit" : "Add"} <ArrowUpRight size={13} /></Text></Pressable>
    </View>
    <Card>
      {todayLog ? <>
        <Text style={{ color: theme.colors.wine, fontWeight: "700" }}>{todayLog.mood || "Check-in saved"}</Text>
        <Text style={{ color: theme.colors.muted, fontSize: 13 }}>
          {todayLog.symptoms.length ? todayLog.symptoms.join(" · ") : "No symptoms recorded"}
        </Text>
      </> : <>
        <Text style={{ color: theme.colors.ink, fontSize: 14 }}>How are you feeling today?</Text>
        <Text style={{ color: theme.colors.muted, fontSize: 12 }}>A quick note can help you notice patterns over time.</Text>
        <Button title="Start today's check-in" onPress={() => router.push("/log")} secondary />
      </>}
    </Card>

    <View style={{ flexDirection: "row", gap: 12 }}>
      <Card style={{ flex: 1 }}>
        <Text style={{ color: theme.colors.muted, fontSize: 11 }}>AVERAGE CYCLE</Text>
        <Text style={{ color: theme.colors.wine, fontSize: 25, fontWeight: "700" }}>{insights.averageCycleLength ? `${insights.averageCycleLength} days` : "—"}</Text>
      </Card>
      <Card style={{ flex: 1 }}>
        <Text style={{ color: theme.colors.muted, fontSize: 11 }}>PERIOD LENGTH</Text>
        <Text style={{ color: theme.colors.wine, fontSize: 25, fontWeight: "700" }}>{insights.averagePeriodLength ? `${insights.averagePeriodLength} days` : "—"}</Text>
      </Card>
    </View>
    <Text style={{ color: theme.colors.muted, fontSize: 11, lineHeight: 17 }}>
      Estimates are based only on the dates you enter. They are approximate, may be inaccurate, and are not medical advice.
    </Text>
  </Screen>;
}
