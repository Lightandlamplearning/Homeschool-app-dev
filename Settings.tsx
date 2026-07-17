import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { Student, ThemeSettings } from "@/lib/types";
import { uid } from "@/lib/types";
import { useStore } from "@/store/AppStore";
import { Card, CardTitle, EmptyNote, Field, IconButton, PillButton, inputCls } from "@/components/ui";

export function SettingsPage() {
  const { state, canEdit } = useStore();

  if (!canEdit) {
    return (
      <div className="space-y-5">
        <h1 className="text-3xl font-semibold text-pine">Settings</h1>
        <EmptyNote>
          Kid mode is on — turn it off (top right) to change settings.
        </EmptyNote>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-semibold text-pine">Settings</h1>
        <p className="text-ink-soft mt-1">
          Everything about the app can be tuned here — {state.students.length} students,
          the school year, the look, and the lists.
        </p>
      </div>
      <GeneralSettings />
      <SchoolYearSettings />
      <StudentsSettings />
      <ReadingScheduleSettings />
      <PortfolioFolderSettings />
      <ThemeSettingsCard />
      <DangerZone />
    </div>
  );
}

function GeneralSettings() {
  const { state, setSettings } = useStore();
  const s = state.settings;
  return (
    <Card>
      <CardTitle title="General" />
      <div className="grid sm:grid-cols-2 gap-x-3">
        <Field label="Greeting">
          <input className={inputCls} value={s.greeting} onChange={(e) => setSettings({ greeting: e.target.value })} />
        </Field>
        <Field label="Term label">
          <input className={inputCls} value={s.termLabel} onChange={(e) => setSettings({ termLabel: e.target.value })} />
        </Field>
        <Field label="School year target (days)">
          <input
            type="number"
            className={inputCls}
            value={s.targetDays}
            onChange={(e) => setSettings({ targetDays: Math.max(1, Number(e.target.value) || 180) })}
          />
        </Field>
        <Field label="Monthly goal (days)">
          <input
            type="number"
            className={inputCls}
            value={s.monthlyGoal}
            onChange={(e) => setSettings({ monthlyGoal: Math.max(1, Number(e.target.value) || 16) })}
          />
        </Field>
      </div>
    </Card>
  );
}

function SchoolYearSettings() {
  const { state, setSettings, notify } = useStore();
  const s = state.settings;
  return (
    <Card>
      <CardTitle
        title="School year"
        subtitle="Setting the first day starts quarterly report-card reminders (every 9 weeks). Setting the last day fires a one-time wrap-up reminder."
      />
      <div className="grid sm:grid-cols-2 gap-x-3">
        <Field label="First day of attendance">
          <input
            type="date"
            className={inputCls}
            value={s.firstDayISO ?? ""}
            onChange={(e) => setSettings({ firstDayISO: e.target.value || null })}
          />
        </Field>
        <Field label="Last day of the school year">
          <input
            type="date"
            className={inputCls}
            value={s.lastDayISO ?? ""}
            onChange={(e) => {
              const v = e.target.value || null;
              setSettings({ lastDayISO: v });
              if (v) {
                notify(
                  "Last day marked",
                  "When the year wraps up, finish and print report cards — the Reports screen can generate a year-end summary."
                );
              }
            }}
          />
        </Field>
      </div>
    </Card>
  );
}

function StudentsSettings() {
  const { state, saveStudent, removeStudent, addStudent } = useStore();
  const [confirming, setConfirming] = useState<string | null>(null);

  return (
    <Card>
      <CardTitle
        title="Students"
        subtitle="Names, AO year labels, and avatar colors. Removing a student also removes their books."
      />
      <div className="space-y-3">
        {state.students.map((st) => (
          <StudentRow
            key={st.id}
            student={st}
            onSave={saveStudent}
            confirming={confirming === st.id}
            onAskRemove={() => setConfirming(st.id)}
            onCancelRemove={() => setConfirming(null)}
            onRemove={() => {
              removeStudent(st.id);
              setConfirming(null);
            }}
          />
        ))}
      </div>
      <div className="mt-4">
        <PillButton tone="moss" onClick={() => addStudent("New student", "AO Year 1", "#7FA377")}>
          <span className="inline-flex items-center gap-1"><Plus size={15} /> Add student</span>
        </PillButton>
      </div>
    </Card>
  );
}

function StudentRow({
  student,
  onSave,
  confirming,
  onAskRemove,
  onCancelRemove,
  onRemove,
}: {
  student: Student;
  onSave: (s: Student) => void;
  confirming: boolean;
  onAskRemove: () => void;
  onCancelRemove: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="rounded-card border border-line p-3">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="color"
          aria-label={`${student.name} avatar color`}
          className="h-10 w-10 shrink-0 cursor-pointer rounded-full border-0 bg-transparent"
          value={student.color}
          onChange={(e) => onSave({ ...student, color: e.target.value })}
        />
        <input
          className={`${inputCls} flex-1 min-w-32`}
          value={student.name}
          onChange={(e) => onSave({ ...student, name: e.target.value })}
        />
        <input
          className={`${inputCls} flex-1 min-w-32`}
          value={student.yearLabel}
          onChange={(e) => onSave({ ...student, yearLabel: e.target.value })}
        />
        {!confirming ? (
          <IconButton label={`Remove ${student.name}`} onClick={onAskRemove}>
            <Trash2 size={16} />
          </IconButton>
        ) : (
          <span className="flex items-center gap-2">
            <PillButton tone="danger" onClick={onRemove}>
              Remove {student.name}?
            </PillButton>
            <PillButton tone="ghost" onClick={onCancelRemove}>
              Keep
            </PillButton>
          </span>
        )}
      </div>
    </div>
  );
}

function ReadingScheduleSettings() {
  const { state, update } = useStore();
  const rs = state.readingSchedule;
  const [newEntry, setNewEntry] = useState("");

  const patch = (fn: (draft: typeof rs) => void) =>
    update((d) => {
      fn(d.readingSchedule);
    });

  return (
    <Card>
      <CardTitle
        title="Shakespeare reading schedule"
        subtitle="Shared by Reading 1 and Reading 2 in the Morning Time Loop — finishing one queues up the next unread portion for the other."
      />
      <Field label="Current play">
        <input
          className={inputCls}
          value={rs.playTitle}
          onChange={(e) => patch((d) => { d.playTitle = e.target.value; })}
        />
      </Field>
      <div className="space-y-1.5 mb-3">
        {rs.entries.map((entry, i) => (
          <div key={entry.id} className="flex items-center gap-2">
            <span className={`w-6 text-right text-xs ${i < rs.position ? "text-moss font-bold" : "text-ink-soft"}`}>
              {i + 1}.
            </span>
            <input
              className={`${inputCls} ${i < rs.position ? "line-through text-ink-soft" : ""}`}
              value={entry.label}
              onChange={(e) => patch((d) => { d.entries[i].label = e.target.value; })}
            />
            <IconButton label="Move up" onClick={() => patch((d) => {
              if (i > 0) [d.entries[i - 1], d.entries[i]] = [d.entries[i], d.entries[i - 1]];
            })}>
              <ArrowUp size={15} />
            </IconButton>
            <IconButton label="Move down" onClick={() => patch((d) => {
              if (i < d.entries.length - 1) [d.entries[i + 1], d.entries[i]] = [d.entries[i], d.entries[i + 1]];
            })}>
              <ArrowDown size={15} />
            </IconButton>
            <IconButton label="Remove" onClick={() => patch((d) => {
              d.entries.splice(i, 1);
              d.position = Math.min(d.position, d.entries.length);
            })}>
              <Trash2 size={15} />
            </IconButton>
          </div>
        ))}
      </div>
      <form
        className="flex gap-2 mb-3"
        onSubmit={(e) => {
          e.preventDefault();
          const label = newEntry.trim();
          if (!label) return;
          patch((d) => { d.entries.push({ id: uid(), label }); });
          setNewEntry("");
        }}
      >
        <input
          className={inputCls}
          placeholder="Add a reading, e.g. Act 5, Scene 2"
          value={newEntry}
          onChange={(e) => setNewEntry(e.target.value)}
        />
        <PillButton tone="moss" type="submit">
          <span className="inline-flex items-center gap-1"><Plus size={15} /> Add</span>
        </PillButton>
      </form>
      <p className="text-xs text-ink-soft mb-2">
        Progress: {rs.position} of {rs.entries.length} readings done.
      </p>
      <PillButton tone="ghost" onClick={() => patch((d) => { d.position = 0; })}>
        Restart schedule
      </PillButton>
    </Card>
  );
}

function PortfolioFolderSettings() {
  const { state, savePortfolioFolders } = useStore();
  const folders = state.portfolioFolders;

  return (
    <Card>
      <CardTitle
        title="Portfolio folders"
        subtitle="The choices offered when adding a photo. Paste each folder's Google Drive link so it's one tap away."
      />
      <div className="space-y-2 mb-3">
        {folders.map((f, i) => (
          <div key={f.id} className="flex flex-wrap items-center gap-2">
            <input
              className={`${inputCls} flex-1 min-w-28`}
              value={f.name}
              onChange={(e) => {
                const next = [...folders];
                next[i] = { ...f, name: e.target.value };
                savePortfolioFolders(next);
              }}
            />
            <input
              className={`${inputCls} flex-[2] min-w-40`}
              placeholder="Google Drive folder link (optional)"
              value={f.driveUrl}
              onChange={(e) => {
                const next = [...folders];
                next[i] = { ...f, driveUrl: e.target.value };
                savePortfolioFolders(next);
              }}
            />
            <IconButton
              label="Remove folder"
              onClick={() => savePortfolioFolders(folders.filter((x) => x.id !== f.id))}
            >
              <Trash2 size={15} />
            </IconButton>
          </div>
        ))}
      </div>
      <PillButton
        tone="moss"
        onClick={() =>
          savePortfolioFolders([...folders, { id: uid(), name: "New folder", driveUrl: "" }])
        }
      >
        <span className="inline-flex items-center gap-1"><Plus size={15} /> Add folder</span>
      </PillButton>
    </Card>
  );
}

const THEME_FIELDS: { key: keyof ThemeSettings; label: string }[] = [
  { key: "paper", label: "Page background" },
  { key: "card", label: "Card background" },
  { key: "pine", label: "Primary (pine)" },
  { key: "moss", label: "Accent (moss)" },
  { key: "mossSoft", label: "Soft moss" },
  { key: "gold", label: "Highlight (gold)" },
  { key: "goldSoft", label: "Soft gold" },
  { key: "blue", label: "Supporting blue" },
  { key: "ink", label: "Text" },
  { key: "inkSoft", label: "Muted text" },
  { key: "line", label: "Borders" },
];

function ThemeSettingsCard() {
  const { state, setTheme } = useStore();
  const t = state.settings.theme;
  return (
    <Card>
      <CardTitle
        title="Look & feel"
        subtitle="Tweak the palette — changes apply everywhere, instantly."
      />
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {THEME_FIELDS.map(({ key, label }) => (
          <label key={key} className="flex items-center gap-2.5 rounded-xl bg-paper px-3 py-2">
            <input
              type="color"
              className="h-8 w-8 shrink-0 cursor-pointer rounded-full border-0 bg-transparent"
              value={t[key]}
              onChange={(e) => setTheme({ [key]: e.target.value })}
            />
            <span className="text-xs font-bold text-ink-soft">{label}</span>
          </label>
        ))}
      </div>
    </Card>
  );
}

function DangerZone() {
  const { resetAllData } = useStore();
  const [confirming, setConfirming] = useState(false);
  return (
    <Card>
      <CardTitle
        title="Start over"
        subtitle="Reset the whole app back to its starting data. This cannot be undone."
      />
      {!confirming ? (
        <PillButton tone="danger" onClick={() => setConfirming(true)}>
          Reset all data
        </PillButton>
      ) : (
        <div className="flex gap-2">
          <PillButton
            tone="danger"
            onClick={() => {
              resetAllData();
              setConfirming(false);
            }}
          >
            Yes, reset everything
          </PillButton>
          <PillButton tone="ghost" onClick={() => setConfirming(false)}>
            Never mind
          </PillButton>
        </div>
      )}
    </Card>
  );
}
