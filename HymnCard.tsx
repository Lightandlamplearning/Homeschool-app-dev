import { useState } from "react";
import { ExternalLink, Music, Pencil, Plus, Trash2 } from "lucide-react";
import type { HymnWeek } from "@/lib/types";
import { uid } from "@/lib/types";
import { useStore } from "@/store/AppStore";
import { Card, CardTitle, Chip, Field, IconButton, Modal, PillButton, inputCls } from "@/components/ui";

/**
 * Hymn / Folk Song rotation: Hymn on Monday, Wednesday, Friday;
 * Folk Song on Tuesday, Thursday. Weekends look ahead to Monday.
 */
export function HymnCard() {
  const { state, canEdit, saveHymnWeeks } = useStore();
  const [editing, setEditing] = useState(false);

  const dow = new Date().getDay(); // 0 Sun … 6 Sat
  const isWeekend = dow === 0 || dow === 6;
  const isHymnDay = dow === 1 || dow === 3 || dow === 5 || isWeekend;
  const week = state.hymnWeeks[state.hymnWeekIndex];

  const title = week ? (isHymnDay ? week.hymnTitle : week.folkTitle) : "";
  const url = week ? (isHymnDay ? week.hymnUrl : week.folkUrl) : "";

  return (
    <Card>
      <CardTitle
        title={isHymnDay ? "Hymn" : "Folk Song"}
        subtitle={
          isWeekend
            ? "Looking ahead to Monday's hymn"
            : `Hymn on Mon · Wed · Fri, folk song on Tue · Thu`
        }
        action={
          canEdit && (
            <IconButton label="Edit hymn rotation" onClick={() => setEditing(true)}>
              <Pencil size={17} />
            </IconButton>
          )
        }
      />
      {week ? (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-paper px-4 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-moss-soft text-pine">
              <Music size={18} />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-ink truncate">{title}</p>
              <p className="text-xs text-ink-soft">{week.label}</p>
            </div>
          </div>
          {url && (
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-pill bg-pine px-4 py-2 text-xs font-bold text-card hover:opacity-90"
            >
              <ExternalLink size={13} /> Play
            </a>
          )}
        </div>
      ) : (
        <p className="text-sm text-ink-soft">No weeks set up yet.</p>
      )}

      <HymnEditor open={editing} onClose={() => setEditing(false)} onSave={saveHymnWeeks} />
    </Card>
  );
}

function HymnEditor({
  open,
  onClose,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (weeks: HymnWeek[], index: number) => void;
}) {
  const { state } = useStore();
  const [weeks, setWeeks] = useState<HymnWeek[]>(state.hymnWeeks);
  const [index, setIndex] = useState(state.hymnWeekIndex);
  const [wasOpen, setWasOpen] = useState(false);
  if (open && !wasOpen) {
    setWeeks(JSON.parse(JSON.stringify(state.hymnWeeks)));
    setIndex(state.hymnWeekIndex);
    setWasOpen(true);
  }
  if (!open && wasOpen) setWasOpen(false);

  const patch = (i: number, p: Partial<HymnWeek>) => {
    const next = [...weeks];
    next[i] = { ...next[i], ...p };
    setWeeks(next);
  };

  return (
    <Modal open={open} onClose={onClose} title="Hymn / Folk Song rotation" wide>
      <p className="text-sm text-ink-soft mb-4">
        Fill in each week from the Folk Songs and Hymns channel, following AO's
        2026–2027 rotation. The current week's songs appear on the Home screen.
      </p>

      <Field label="Current week">
        <select
          className={inputCls}
          value={index}
          onChange={(e) => setIndex(Number(e.target.value))}
        >
          {weeks.map((w, i) => (
            <option key={w.id} value={i}>
              {w.label}
            </option>
          ))}
        </select>
      </Field>

      <div className="space-y-4 mb-4">
        {weeks.map((w, i) => (
          <div key={w.id} className="rounded-card border border-line p-3">
            <div className="flex items-center gap-2 mb-2">
              <input
                className={inputCls}
                value={w.label}
                onChange={(e) => patch(i, { label: e.target.value })}
              />
              {i === index && <Chip tone="gold">Current</Chip>}
              <IconButton
                label="Remove week"
                onClick={() => {
                  const next = weeks.filter((x) => x.id !== w.id);
                  setWeeks(next);
                  if (index >= next.length) setIndex(Math.max(0, next.length - 1));
                }}
              >
                <Trash2 size={15} />
              </IconButton>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <Field label="Hymn title">
                  <input className={inputCls} value={w.hymnTitle} onChange={(e) => patch(i, { hymnTitle: e.target.value })} />
                </Field>
                <Field label="Hymn video URL">
                  <input className={inputCls} value={w.hymnUrl} onChange={(e) => patch(i, { hymnUrl: e.target.value })} />
                </Field>
              </div>
              <div>
                <Field label="Folk song title">
                  <input className={inputCls} value={w.folkTitle} onChange={(e) => patch(i, { folkTitle: e.target.value })} />
                </Field>
                <Field label="Folk song video URL">
                  <input className={inputCls} value={w.folkUrl} onChange={(e) => patch(i, { folkUrl: e.target.value })} />
                </Field>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <PillButton
          tone="moss"
          onClick={() =>
            setWeeks([
              ...weeks,
              {
                id: uid(),
                label: `Week ${weeks.length + 1}`,
                hymnTitle: "",
                hymnUrl: "",
                folkTitle: "",
                folkUrl: "",
              },
            ])
          }
        >
          <span className="inline-flex items-center gap-1"><Plus size={15} /> Add week</span>
        </PillButton>
        <PillButton
          tone="pine"
          onClick={() => {
            onSave(weeks, index);
            onClose();
          }}
        >
          Save changes
        </PillButton>
      </div>
    </Modal>
  );
}
