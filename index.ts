export type Period = {
  id: number;
  startDate: string;
  endDate: string | null;
  createdAt: string;
};

export type DailyLog = {
  id: number;
  logDate: string;
  mood: string | null;
  energy: number | null;
  sleepHours: number | null;
  symptoms: string[];
  note: string | null;
};

export type JournalEntry = {
  id: number;
  entryDate: string;
  title: string;
  body: string;
  createdAt: string;
};

export type CycleInsights = {
  averageCycleLength: number | null;
  averagePeriodLength: number | null;
  cycleLengths: number[];
  nextPeriodEstimate: string | null;
  daysUntilEstimate: number | null;
  enoughHistory: boolean;
};
