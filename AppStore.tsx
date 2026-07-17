import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  AppState,
  Book,
  Checklist,
  DayStatus,
  HymnWeek,
  Loop,
  LoopItem,
  PortfolioEntry,
  PortfolioFolder,
  SavedReport,
  Settings,
  Student,
} from "@/lib/types";
import { uid } from "@/lib/types";
import { buildSeedState } from "@/lib/seed";
import { storage } from "@/lib/storage";
import { quarterDates } from "@/lib/attendance";
import { todayISO } from "@/lib/dates";

interface StoreApi {
  state: AppState;
  ready: boolean;
  /** True when editing is allowed (kid mode off). */
  canEdit: boolean;
  update: (fn: (draft: AppState) => void) => void;
  // Convenience actions
  setSettings: (patch: Partial<Settings>) => void;
  setTheme: (patch: Partial<Settings["theme"]>) => void;
  setAttendance: (iso: string, status: DayStatus | undefined) => void;
  checkOffChecklist: (checklistId: string) => void;
  uncheckChecklist: (checklistId: string) => void;
  saveChecklist: (cl: Checklist) => void;
  addChecklist: (name: string) => void;
  removeChecklist: (id: string) => void;
  completeLoopItem: (loopId: string) => void;
  saveLoop: (loop: Loop) => void;
  addLoop: (name: string) => void;
  removeLoop: (id: string) => void;
  saveStudent: (student: Student) => void;
  removeStudent: (id: string) => void;
  addStudent: (name: string, yearLabel: string, color: string) => void;
  saveBook: (book: Book) => void;
  removeBook: (id: string) => void;
  saveHymnWeeks: (weeks: HymnWeek[], index: number) => void;
  savePortfolioFolders: (folders: PortfolioFolder[]) => void;
  addPortfolioEntry: (entry: PortfolioEntry) => void;
  removePortfolioEntry: (id: string) => void;
  addReport: (report: SavedReport) => void;
  removeReport: (id: string) => void;
  markNotificationsRead: () => void;
  notify: (title: string, body: string) => void;
  resetAllData: () => void;
}

const Ctx = createContext<StoreApi | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => buildSeedState());
  const [ready, setReady] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Load persisted state once.
  useEffect(() => {
    storage.loadState().then((saved) => {
      if (saved) setState(saved);
      setReady(true);
    });
  }, []);

  // Persist on every change (after initial load).
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => void storage.saveState(stateRef.current), 250);
    return () => clearTimeout(t);
  }, [state, ready]);

  // Apply theme as CSS variables.
  useEffect(() => {
    const t = state.settings.theme;
    const root = document.documentElement;
    const map: Record<string, string> = {
      "--paper": t.paper, "--card": t.card, "--pine": t.pine, "--moss": t.moss,
      "--moss-soft": t.mossSoft, "--gold": t.gold, "--gold-soft": t.goldSoft,
      "--blue": t.blue, "--ink": t.ink, "--ink-soft": t.inkSoft, "--line": t.line,
    };
    for (const [k, v] of Object.entries(map)) root.style.setProperty(k, v);
  }, [state.settings.theme]);

  // Report-card reminders: quarterly (every 9 weeks) from first day; wrap-up on last day.
  useEffect(() => {
    if (!ready) return;
    const today = todayISO();
    const { firstDayISO, lastDayISO } = state.settings;
    const fired = new Set(state.firedReminders);
    const due: { key: string; title: string; body: string }[] = [];

    if (firstDayISO) {
      for (const q of quarterDates(firstDayISO)) {
        if (q.iso <= today && !fired.has(q.key)) {
          due.push({
            key: q.key,
            title: `Report cards — quarter ${q.quarter}`,
            body: "Nine more weeks in the books. A good moment to fill out report cards for each student.",
          });
        }
      }
    }
    if (lastDayISO && lastDayISO <= today && !fired.has("wrapup")) {
      due.push({
        key: "wrapup",
        title: "School year wrapped up",
        body: "You marked the last day of the year — time to finish and print report cards, and generate a year-end report.",
      });
    }
    if (due.length > 0) {
      setState((s) => ({
        ...s,
        firedReminders: [...s.firedReminders, ...due.map((d) => d.key)],
        notifications: [
          ...due.map((d) => ({
            id: uid(),
            dateISO: new Date().toISOString(),
            title: d.title,
            body: d.body,
            read: false,
          })),
          ...s.notifications,
        ],
      }));
    }
  }, [ready, state.settings.firstDayISO, state.settings.lastDayISO, state.firedReminders]);

  const api = useMemo<StoreApi>(() => {
    const update = (fn: (draft: AppState) => void) => {
      setState((prev) => {
        const draft: AppState = JSON.parse(JSON.stringify(prev));
        fn(draft);
        return draft;
      });
    };

    return {
      state,
      ready,
      canEdit: !state.settings.kidMode,
      update,

      setSettings: (patch) => update((d) => Object.assign(d.settings, patch)),
      setTheme: (patch) => update((d) => Object.assign(d.settings.theme, patch)),

      setAttendance: (iso, status) =>
        update((d) => {
          if (status === undefined) delete d.attendance[iso];
          else d.attendance[iso] = status;
        }),

      checkOffChecklist: (id) =>
        update((d) => {
          const cl = d.checklists.find((c) => c.id === id);
          if (cl && cl.position < cl.entries.length) cl.position += 1;
        }),
      uncheckChecklist: (id) =>
        update((d) => {
          const cl = d.checklists.find((c) => c.id === id);
          if (cl && cl.position > 0) cl.position -= 1;
        }),
      saveChecklist: (next) =>
        update((d) => {
          const i = d.checklists.findIndex((c) => c.id === next.id);
          if (i >= 0) d.checklists[i] = next;
          else d.checklists.push(next);
        }),
      addChecklist: (name) =>
        update((d) => {
          d.checklists.push({ id: uid(), name, entries: [], position: 0 });
        }),
      removeChecklist: (id) =>
        update((d) => {
          d.checklists = d.checklists.filter((c) => c.id !== id || c.builtin);
        }),

      completeLoopItem: (loopId) =>
        update((d) => {
          const loop = d.loops.find((l) => l.id === loopId);
          if (!loop || loop.items.length === 0) return;
          const item = loop.items[loop.position];
          if (item?.usesReadingSchedule) {
            const rs = d.readingSchedule;
            if (rs.position < rs.entries.length) rs.position += 1;
          }
          if (loop.position + 1 >= loop.items.length) {
            loop.position = 0;
            loop.cycles += 1;
          } else {
            loop.position += 1;
          }
        }),
      saveLoop: (next) =>
        update((d) => {
          const i = d.loops.findIndex((l) => l.id === next.id);
          if (i >= 0) d.loops[i] = next;
          else d.loops.push(next);
        }),
      addLoop: (name) =>
        update((d) => {
          d.loops.push({ id: uid(), name, items: [], position: 0, cycles: 0 });
        }),
      removeLoop: (id) =>
        update((d) => {
          d.loops = d.loops.filter((l) => l.id !== id || l.builtin);
        }),

      saveStudent: (st) =>
        update((d) => {
          const i = d.students.findIndex((s) => s.id === st.id);
          if (i >= 0) d.students[i] = st;
        }),
      removeStudent: (id) =>
        update((d) => {
          d.students = d.students.filter((s) => s.id !== id);
          d.books = d.books.filter((b) => b.studentId !== id);
          for (const loop of d.loops) {
            for (const item of loop.items) {
              item.studentIds = item.studentIds.filter((sid) => sid !== id);
            }
          }
        }),
      addStudent: (name, yearLabel, color) =>
        update((d) => {
          d.students.push({ id: uid(), name, yearLabel, color });
        }),

      saveBook: (book) =>
        update((d) => {
          const i = d.books.findIndex((b) => b.id === book.id);
          if (i >= 0) d.books[i] = book;
          else d.books.push(book);
        }),
      removeBook: (id) =>
        update((d) => {
          d.books = d.books.filter((b) => b.id !== id);
        }),

      saveHymnWeeks: (weeks, index) =>
        update((d) => {
          d.hymnWeeks = weeks;
          d.hymnWeekIndex = Math.max(0, Math.min(index, weeks.length - 1));
        }),

      savePortfolioFolders: (folders) =>
        update((d) => {
          d.portfolioFolders = folders;
        }),
      addPortfolioEntry: (entry) =>
        update((d) => {
          d.portfolio.unshift(entry);
        }),
      removePortfolioEntry: (id) =>
        update((d) => {
          const entry = d.portfolio.find((p) => p.id === id);
          if (entry) void storage.deleteImage(entry.imageKey);
          d.portfolio = d.portfolio.filter((p) => p.id !== id);
        }),

      addReport: (report) =>
        update((d) => {
          d.reports.unshift(report);
        }),
      removeReport: (id) =>
        update((d) => {
          d.reports = d.reports.filter((r) => r.id !== id);
        }),

      markNotificationsRead: () =>
        update((d) => {
          for (const n of d.notifications) n.read = true;
        }),
      notify: (title, body) =>
        update((d) => {
          d.notifications.unshift({
            id: uid(),
            dateISO: new Date().toISOString(),
            title,
            body,
            read: false,
          });
        }),

      resetAllData: () => {
        setState(buildSeedState());
      },
    };
  }, [state, ready]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useStore(): StoreApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used inside AppStoreProvider");
  return ctx;
}
