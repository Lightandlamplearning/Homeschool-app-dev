/** Local-time date helpers. All keys are yyyy-mm-dd in the device's timezone. */

export function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function fromISO(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function todayISO(): string {
  return toISO(new Date());
}

export function addDays(iso: string, days: number): string {
  const d = fromISO(iso);
  d.setDate(d.getDate() + days);
  return toISO(d);
}

export function longDate(d: Date): string {
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function monthLabel(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
}

/** 0 = Sunday … 6 = Saturday */
export function dayOfWeek(iso: string): number {
  return fromISO(iso).getDay();
}

export function isSameMonth(iso: string, year: number, month: number): boolean {
  const d = fromISO(iso);
  return d.getFullYear() === year && d.getMonth() === month;
}

/** Format 86.5 as "86½", 87 as "87". */
export function formatHalf(n: number): string {
  const whole = Math.floor(n);
  const frac = n - whole;
  if (frac >= 0.25 && frac < 0.75) return `${whole}½`;
  return String(Math.round(n));
}

export function weekdayName(dow: number): string {
  return ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][dow];
}
