import { addDays, daysBetween, todayISO } from "./dates";
import type { CycleInsights, Period } from "@/types";

export function calculateInsights(periods: Period[]): CycleInsights {
  const sorted = [...periods].sort((a, b) => a.startDate.localeCompare(b.startDate));
  const cycleLengths: number[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const length = daysBetween(sorted[i - 1].startDate, sorted[i].startDate);
    if (length >= 15 && length <= 90) cycleLengths.push(length);
  }

  const completedLengths = sorted
    .filter((p) => p.endDate)
    .map((p) => daysBetween(p.startDate, p.endDate!) + 1)
    .filter((n) => n >= 1 && n <= 15);

  const averageCycleLength = cycleLengths.length
    ? Math.round(cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length)
    : null;

  const averagePeriodLength = completedLengths.length
    ? Math.round(completedLengths.reduce((a, b) => a + b, 0) / completedLengths.length)
    : null;

  const latest = sorted[sorted.length - 1];
  const enoughHistory = cycleLengths.length >= 2;
  const nextPeriodEstimate = latest && averageCycleLength
    ? addDays(latest.startDate, averageCycleLength)
    : null;

  return {
    averageCycleLength,
    averagePeriodLength,
    cycleLengths,
    nextPeriodEstimate,
    daysUntilEstimate: nextPeriodEstimate
      ? daysBetween(todayISO(), nextPeriodEstimate)
      : null,
    enoughHistory,
  };
}
