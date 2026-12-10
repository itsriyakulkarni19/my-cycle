export const toISODate = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const parseISODate = (value: string) => {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
};

export const addDays = (value: string, days: number) => {
  const date = parseISODate(value);
  date.setDate(date.getDate() + days);
  return toISODate(date);
};

export const daysBetween = (start: string, end: string) => {
  const a = parseISODate(start).getTime();
  const b = parseISODate(end).getTime();
  return Math.round((b - a) / 86400000);
};

export const formatDate = (value: string, options?: Intl.DateTimeFormatOptions) =>
  parseISODate(value).toLocaleDateString("en-IN", options ?? {
    day: "numeric", month: "short", year: "numeric",
  });

export const todayISO = () => toISODate(new Date());

export const monthLabel = (date: Date) =>
  date.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
