import React, { useCallback, useState } from "react";
import { Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { Screen } from "@/components/Screen";
import { Card, Heading } from "@/components/UI";
import { getPeriods, useDatabase } from "@/database/db";
import { calculateInsights } from "@/utils/cycle";
import { formatDate } from "@/utils/dates";
import { theme } from "@/constants/theme";
import type { Period } from "@/types";

export default function InsightsScreen() {
  const { db } = useDatabase();
  const [periods, setPeriods] = useState<Period[]>([]);
  useFocusEffect(useCallback(() => { if (db) getPeriods(db).then(setPeriods); }, [db]));
  const data = calculateInsights(periods);
  return <Screen>
    <Heading eyebrow="PATTERNS, NOT PRESSURE" title="Your insights." subtitle="A summary of the information you've chosen to record." />
    <View style={{ flexDirection: "row", gap: 12 }}>
      <Card style={{ flex: 1 }}>
        <Text style={{ color: theme.colors.muted, fontSize: 10 }}>AVG. CYCLE</Text>
        <Text style={{ color: theme.colors.wine, fontSize: 27, fontWeight: "800" }}>{data.averageCycleLength ? `${data.averageCycleLength}` : "—"}</Text>
        <Text style={{ color: theme.colors.muted, fontSize: 11 }}>days</Text>
      </Card>
      <Card style={{ flex: 1 }}>
        <Text style={{ color: theme.colors.muted, fontSize: 10 }}>AVG. PERIOD</Text>
        <Text style={{ color: theme.colors.wine, fontSize: 27, fontWeight: "800" }}>{data.averagePeriodLength ? `${data.averagePeriodLength}` : "—"}</Text>
        <Text style={{ color: theme.colors.muted, fontSize: 11 }}>days</Text>
      </Card>
    </View>
    <Card>
      <Text style={{ color: theme.colors.wine, fontSize: 16, fontWeight: "700" }}>Cycle history</Text>
      {data.cycleLengths.length ? data.cycleLengths.map((n, i) => <View key={i} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: theme.colors.line }}>
        <Text style={{ color: theme.colors.muted }}>Cycle {i + 1}</Text>
        <Text style={{ color: theme.colors.wine, fontWeight: "700" }}>{n} days</Text>
      </View>) : <Text style={{ color: theme.colors.muted, lineHeight: 21 }}>Record at least two period start dates to begin comparing cycle lengths.</Text>}
    </Card>
    <Card style={{ backgroundColor: theme.colors.roseLight }}>
      <Text style={{ color: theme.colors.wine, fontSize: 16, fontWeight: "700" }}>Next period estimate</Text>
      {data.enoughHistory && data.nextPeriodEstimate
        ? <Text style={{ color: theme.colors.wine, fontSize: 22, fontWeight: "800" }}>{formatDate(data.nextPeriodEstimate)}</Text>
        : <Text style={{ color: theme.colors.muted, lineHeight: 21 }}>More recorded history is needed before My Cycle shows an estimate. Estimates are approximate and can vary.</Text>}
    </Card>
    <Text style={{ color: theme.colors.muted, fontSize: 11, lineHeight: 17 }}>
      These summaries describe your recorded data only. They are not medical predictions, diagnosis, or contraceptive guidance.
    </Text>
  </Screen>;
}
