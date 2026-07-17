import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useStore } from "@/store/AppStore";
import { Card, CardTitle, Chip } from "@/components/ui";
import { creditedInMonth, creditedTotal, cycleStatus, pacing } from "@/lib/attendance";
import { formatHalf, monthLabel, todayISO, toISO } from "@/lib/dates";

export function AttendancePage() {
  const { state, canEdit, setAttendance } = useStore();
  const now = new Date();
  const [view, setView] = useState({ year: now.getFullYear(), month: now.getMonth() });

  const total = creditedTotal(state.attendance);
  const remaining = Math.max(0, state.settings.targetDays - total);
  const monthCredit = creditedInMonth(state.attendance, view.year, view.month);
  const pace = pacing(state, now);
  const today = todayISO();

  // Calendar grid
  const firstDow = new Date(view.year, view.month, 1).getDay();
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
  const cells: (string | null)[] = [
    ...Array.from({ length: firstDow }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) =>
      toISO(new Date(view.year, view.month, i + 1))
    ),
  ];

  const shift = (dir: -1 | 1) => {
    let { year, month } = view;
    month += dir;
    if (month < 0) { month = 11; year -= 1; }
    if (month > 11) { month = 0; year += 1; }
    setView({ year, month });
  };

  const statusStyle = (iso: string): string => {
    const s = state.attendance[iso];
    if (s === "whole") return "bg-moss text-card";
    if (s === "half") return "bg-moss-soft text-pine";
    if (s === "off") return "bg-gold-soft text-ink-soft";
    return "bg-white/60 text-ink";
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-semibold text-pine">Attendance</h1>
        <p className="text-ink-soft mt-1">
          Tap any day — past or present — to cycle it through whole day, half day, and day off.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="text-center">
          <p className="font-display text-3xl font-semibold text-pine">{formatHalf(total)}</p>
          <p className="text-xs font-bold text-ink-soft mt-1">days completed</p>
        </Card>
        <Card className="text-center">
          <p className="font-display text-3xl font-semibold text-pine">{formatHalf(remaining)}</p>
          <p className="text-xs font-bold text-ink-soft mt-1">
            remaining to {state.settings.targetDays}
          </p>
        </Card>
        <Card className="text-center">
          <p className="font-display text-3xl font-semibold text-pine">
            {formatHalf(monthCredit)}<span className="text-lg text-ink-soft"> / {state.settings.monthlyGoal}</span>
          </p>
          <p className="text-xs font-bold text-ink-soft mt-1">this month's goal</p>
        </Card>
      </div>

      {/* Calendar */}
      <Card>
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => shift(-1)}
            className="flex h-9 w-9 items-center justify-center rounded-full text-ink-soft hover:bg-paper hover:text-pine"
            aria-label="Previous month"
          >
            <ChevronLeft size={18} />
          </button>
          <h2 className="text-lg font-semibold text-pine">
            {monthLabel(view.year, view.month)}
          </h2>
          <button
            type="button"
            onClick={() => shift(1)}
            className="flex h-9 w-9 items-center justify-center rounded-full text-ink-soft hover:bg-paper hover:text-pine"
            aria-label="Next month"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center">
          {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
            <span key={i} className="text-[11px] font-bold text-ink-soft py-1">
              {d}
            </span>
          ))}
          {cells.map((iso, i) =>
            iso === null ? (
              <span key={`x-${i}`} />
            ) : (
              <button
                key={iso}
                type="button"
                disabled={!canEdit}
                onClick={() => setAttendance(iso, cycleStatus(state.attendance[iso]))}
                className={`aspect-square rounded-xl text-sm font-bold transition-colors disabled:cursor-default ${statusStyle(iso)} ${
                  iso === today ? "ring-2 ring-gold" : ""
                } ${canEdit ? "hover:ring-2 hover:ring-moss" : ""}`}
              >
                {Number(iso.slice(-2))}
                {state.attendance[iso] === "half" && (
                  <span className="block text-[9px] leading-none -mt-0.5">½</span>
                )}
              </button>
            )
          )}
        </div>

        {/* Legend */}
        <div className="mt-4 flex flex-wrap gap-2">
          <Chip tone="moss">Whole day</Chip>
          <Chip tone="plain" className="!bg-moss-soft !text-pine">Half day (two = one whole)</Chip>
          <Chip tone="gold">Day off</Chip>
        </div>
      </Card>

      <Card>
        <CardTitle title="Pacing" />
        <p className="text-sm text-ink-soft">{pace.note}</p>
      </Card>
    </div>
  );
}
