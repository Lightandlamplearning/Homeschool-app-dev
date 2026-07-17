import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, ListPlus, Plus } from "lucide-react";
import { useStore } from "@/store/AppStore";
import { Card, CardTitle, Chip, PillButton } from "@/components/ui";
import { StudentPicker } from "@/components/StudentPicker";
import { ChecklistCard } from "@/components/ChecklistCard";
import { LoopCard } from "@/components/LoopCard";
import { HymnCard } from "@/components/HymnCard";
import { creditedTotal, pacing, statusLabel } from "@/lib/attendance";
import { formatHalf, longDate, todayISO } from "@/lib/dates";
import type { DayStatus } from "@/lib/types";

export function HomePage() {
  const { state, canEdit, setAttendance, addLoop, addChecklist, removeLoop, removeChecklist } = useStore();
  const [adding, setAdding] = useState(false);

  const now = new Date();
  const today = todayISO();
  const total = creditedTotal(state.attendance);
  const pace = pacing(state, now);
  const todayStatus = state.attendance[today];

  const bible = state.checklists.find((c) => c.builtin === "bible");
  const nature = state.checklists.find((c) => c.builtin === "nature");
  const customLists = state.checklists.filter((c) => !c.builtin);
  const morning = state.loops.find((l) => l.builtin === "morning");
  const lunch = state.loops.find((l) => l.builtin === "lunch");
  const customLoops = state.loops.filter((l) => !l.builtin);

  const setToday = (s: DayStatus) =>
    setAttendance(today, todayStatus === s ? undefined : s);

  return (
    <div className="space-y-5">
      {/* Greeting */}
      <div>
        <h1 className="text-3xl font-semibold text-pine">{state.settings.greeting}</h1>
        <p className="text-ink-soft mt-1">
          {longDate(now)} · {state.settings.termLabel}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Chip tone="moss">
            Day {formatHalf(total)} of {state.settings.targetDays}
          </Chip>
          <Chip tone="gold">
            {formatHalf(pace.monthCredit)} of {pace.goal} this month
          </Chip>
        </div>
      </div>

      {/* Student picker */}
      <Card>
        <CardTitle title="Students" subtitle="Tap a face to open their books" />
        <StudentPicker />
      </Card>

      {bible && <ChecklistCard checklist={bible} />}

      <HymnCard />

      {morning && <LoopCard loop={morning} />}

      {lunch && <LoopCard loop={lunch} />}

      {nature && <ChecklistCard checklist={nature} />}

      {/* Custom loops and checklists */}
      {customLoops.map((l) => (
        <LoopCard key={l.id} loop={l} onRemove={() => removeLoop(l.id)} />
      ))}
      {customLists.map((c) => (
        <ChecklistCard key={c.id} checklist={c} onRemove={() => removeChecklist(c.id)} />
      ))}

      {/* Attendance quick card */}
      <Card>
        <CardTitle
          title="Attendance"
          subtitle={`Today: ${statusLabel(todayStatus)}`}
          action={
            <Link
              to="/attendance"
              className="inline-flex items-center gap-1.5 rounded-pill bg-moss-soft px-3.5 py-1.5 text-xs font-bold text-pine hover:bg-moss/40"
            >
              <CalendarDays size={14} /> Full calendar
            </Link>
          }
        />
        {canEdit ? (
          <div className="flex flex-wrap gap-2">
            {(["whole", "half", "off"] as DayStatus[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setToday(s)}
                className={`rounded-pill px-4 py-2 text-sm font-bold transition-colors ${
                  todayStatus === s
                    ? s === "off"
                      ? "bg-gold text-card"
                      : "bg-pine text-card"
                    : "bg-paper text-ink-soft hover:bg-moss-soft hover:text-pine"
                }`}
              >
                {statusLabel(s)}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-ink-soft">Ask a parent to mark today.</p>
        )}
        <p className="mt-3 text-sm text-ink-soft">{pace.note}</p>
      </Card>

      {/* Add custom loop / list */}
      {canEdit && (
        <div className="flex flex-wrap gap-2 justify-center pt-1">
          {!adding ? (
            <PillButton tone="ghost" onClick={() => setAdding(true)}>
              <span className="inline-flex items-center gap-1.5"><Plus size={15} /> Add a loop or checklist</span>
            </PillButton>
          ) : (
            <>
              <PillButton
                tone="moss"
                onClick={() => {
                  addLoop("New Loop");
                  setAdding(false);
                }}
              >
                <span className="inline-flex items-center gap-1.5"><ListPlus size={15} /> New rotating loop</span>
              </PillButton>
              <PillButton
                tone="moss"
                onClick={() => {
                  addChecklist("New Checklist");
                  setAdding(false);
                }}
              >
                <span className="inline-flex items-center gap-1.5"><ListPlus size={15} /> New ordered checklist</span>
              </PillButton>
              <PillButton tone="ghost" onClick={() => setAdding(false)}>
                Cancel
              </PillButton>
            </>
          )}
        </div>
      )}
    </div>
  );
}

