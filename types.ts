/** Core data model — mirrors "04 — Data Model" from the planning docs. */

export type ResourceType = "link" | "pdf" | "video" | "note";

export interface Resource {
  id: string;
  type: ResourceType;
  label: string;
  /** URL for link/pdf/video; unused for note */
  url?: string;
  /** Free text for note */
  note?: string;
}

export interface Student {
  id: string;
  name: string;
  /** AO curriculum placement label, e.g. "Year 8 Lite" — not a literal grade */
  yearLabel: string;
  /** Hex color for the avatar chip */
  color: string;
}

export interface Book {
  id: string;
  studentId: string;
  title: string;
  author: string;
  subject: string;
  term: string;
  sortOrder: number;
  resources: Resource[];
}

export interface ChecklistEntry {
  id: string;
  label: string;
}

/** Ordered, non-date-based checklist (Daily Bible Reading, Nature Study, custom lists). */
export interface Checklist {
  id: string;
  name: string;
  entries: ChecklistEntry[];
  /** Index of the next unchecked entry. entries.length = all done. */
  position: number;
  builtin?: "bible" | "nature";
}

export interface LoopItem {
  id: string;
  title: string;
  studentIds: string[]; // empty = whole family
  resource?: Resource | null;
  /** True for Shakespeare Reading 1 & 2 — completing advances the shared reading schedule. */
  usesReadingSchedule?: boolean;
}

/** Rotating loop that advances one item at a time as items are completed. */
export interface Loop {
  id: string;
  name: string;
  items: LoopItem[];
  /** Index of the "up next" item in the current cycle. */
  position: number;
  /** Completed full cycles, for a gentle "Round N" label. */
  cycles: number;
  builtin?: "morning" | "lunch";
}

/** Shared, ordered Shakespeare reading schedule pulled by two loop items. */
export interface ReadingSchedule {
  playTitle: string;
  entries: ChecklistEntry[];
  position: number;
}

export interface HymnWeek {
  id: string;
  label: string;
  hymnTitle: string;
  hymnUrl: string;
  folkTitle: string;
  folkUrl: string;
}

export type DayStatus = "whole" | "half" | "off";

export interface PortfolioFolder {
  id: string;
  name: string;
  /** Optional link to the matching Google Drive subfolder (integration point). */
  driveUrl: string;
}

export interface PortfolioEntry {
  id: string;
  dateISO: string;
  folderId: string;
  caption: string;
  /** Key of the image blob in local image storage (IndexedDB). */
  imageKey: string;
}

export interface SavedReport {
  id: string;
  createdISO: string;
  startISO: string;
  endISO: string;
  wholeDays: number;
  halfDays: number;
  offDays: number;
  creditedDays: number;
  perStudent: {
    studentName: string;
    yearLabel: string;
    subjects: { subject: string; books: string[] }[];
  }[];
}

export interface AppNotification {
  id: string;
  dateISO: string;
  title: string;
  body: string;
  read: boolean;
}

export interface ThemeSettings {
  paper: string;
  card: string;
  pine: string;
  moss: string;
  mossSoft: string;
  gold: string;
  goldSoft: string;
  blue: string;
  ink: string;
  inkSoft: string;
  line: string;
}

export interface Settings {
  greeting: string;
  termLabel: string;
  targetDays: number;
  monthlyGoal: number;
  firstDayISO: string | null;
  lastDayISO: string | null;
  /** Kid mode hides all editing and check-off actions (browse + open links only). */
  kidMode: boolean;
  theme: ThemeSettings;
}

export interface AppState {
  version: number;
  settings: Settings;
  students: Student[];
  books: Book[];
  checklists: Checklist[];
  loops: Loop[];
  readingSchedule: ReadingSchedule;
  hymnWeeks: HymnWeek[];
  hymnWeekIndex: number;
  /** dateISO (yyyy-mm-dd) -> status. Unmarked days are absent. */
  attendance: Record<string, DayStatus>;
  portfolioFolders: PortfolioFolder[];
  portfolio: PortfolioEntry[];
  reports: SavedReport[];
  notifications: AppNotification[];
  /** Reminder keys already fired (e.g. "quarter-1", "wrapup"). */
  firedReminders: string[];
}

export const uid = (): string =>
  Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
