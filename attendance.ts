import type { AppState, DayStatus } from "./types";
import { fromISO, isSameMonth } from "./dates";

export const DAY_CREDIT: Record<DayStatus, number> = {
  whole: 1,
  half: 0.5, // two half days count as one whole day
  off: 0,
};

export function creditedTotal(attendance: Record<string, DayStatus>): number {
  return Object.values(attendance).reduce((sum, s) => sum + DAY_CREDIT[s], 0);
}

export function creditedInMonth(
  attendance: Record<string, DayStatus>,
  year: number,
  month: number
): number {
  return Object.entries(attendance).reduce(
    (sum, [iso, s]) => (isSameMonth(iso, year, month) ? sum + DAY_CREDIT[s] : sum),
    0
  );
}

export function countByStatus(
  attendance: Record<string, DayStatus>,
  start?: string,
  end?: string
): { whole: number; half: number; off: number } {
  const out = { whole: 0, half: 0, off: 0 };
  for (const [iso, s] of Object.entries(attendance)) {
    if (start && iso < start) continue;
    if (end && iso > end) continue;
    out[s] += 1;
  }
  return out;
}

/** Remaining school weekdays in the month after (and excluding) today. */
export function weekdaysLeftInMonth(now: Date): number {
  const year = now.getFullYear();
  const month = now.getMonth();
  const last = new Date(year, month + 1, 0).getDate();
  let count = 0;
  for (let d = now.getDate() + 1; d <= last; d++) {
    const dow = new Date(year, month, d).getDay();
    if (dow >= 1 && dow <= 5) count++;
  }
  return count;
}

export interface PacingInfo {
  monthCredit: number;
  goal: number;
  spareDays: number;
  note: string;
}

/** Plain-language pacing note for the current month. */
export function pacing(state: AppState, now: Date): PacingInfo {
  const goal = state.settings.monthlyGoal;
  const monthCredit = creditedInMonth(state.attendance, now.getFullYear(), now.getMonth());
  const needed = Math.max(0, goal - monthCredit);
  const weekdaysLeft = weekdaysLeftInMonth(now);
  const spareDays = Math.max(0, weekdaysLeft - needed);

  let note: string;
  if (needed === 0) {
    note = "You've already met this month's goal — anything more is a bonus.";
  } else if (weekdaysLeft >= needed) {
    note = `${needed} more school ${needed === 1 ? "day" : "days"} to hit this month's goal — you can spare ${spareDays} ${spareDays === 1 ? "day" : "days"} off.`;
  } else {
    note = `To reach the monthly goal you'd need ${needed} more ${needed === 1 ? "day" : "days"}, but only ${weekdaysLeft} ${weekdaysLeft === 1 ? "weekday remains" : "weekdays remain"} — that's okay, next month can catch up.`;
  }
  return { monthCredit, goal, spareDays, note };
}

export const cycleStatus = (s: DayStatus | undefined): DayStatus | undefined => {
  if (s === undefined) return "whole";
  if (s === "whole") return "half";
  if (s === "half") return "off";
  return undefined; // off -> unmarked
};

export function statusLabel(s: DayStatus | undefined): string {
  if (s === "whole") return "Whole day";
  if (s === "half") return "Half day";
  if (s === "off") return "Day off";
  return "Not marked";
}

/** Quarterly reminder dates: every 9 weeks (63 days) from the first day, 4 quarters. */
export function quarterDates(firstDayISO: string): { key: string; iso: string; quarter: number }[] {
  const out: { key: string; iso: string; quarter: number }[] = [];
  const d0 = fromISO(firstDayISO);
  for (let q = 1; q <= 4; q++) {
    const d = new Date(d0);
    d.setDate(d.getDate() + 63 * q);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    out.push({ key: `quarter-${q}`, iso, quarter: q });
  }
  return out;
}
