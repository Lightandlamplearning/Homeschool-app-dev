import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, BookOpen, Check, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import type { Loop, LoopItem } from "@/lib/types";
import { uid } from "@/lib/types";
import { useStore } from "@/store/AppStore";
import { Card, CardTitle, Chip, EmptyNote, Field, IconButton, Modal, PillButton, inputCls } from "@/components/ui";
import { ResourceFields } from "@/components/ResourceFields";

/**
 * Rotating loop card. Advances one item at a time as items are completed —
 * not locked to calendar days, so a skipped day doesn't break the rhythm.
 *
 * Shakespeare items (usesReadingSchedule) pull from one shared, ordered
 * reading schedule; opening their link and returning to the app auto-advances
 * them (Page Visibility API as a proxy for "finished listening").
 */
export function LoopCard({ loop, onRemove }: { loop: Loop; onRemove?: () => void }) {
  const { state, canEdit, completeLoopItem, saveLoop } = useStore();
  const [editing, setEditing] = useState(false);
  const pendingAutoAdvance = useRef(false);

  const current = loop.items[loop.position];

  // Auto-advance when returning from a tapped-out reading link.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible" && pendingAutoAdvance.current) {
        pendingAutoAdvance.current = false;
        completeLoopItem(loop.id);
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [loop.id, completeLoopItem]);

  const studentNames = (ids: string[]): string => {
    if (ids.length === 0) return "Whole family";
    const names = state.students.filter((s) => ids.includes(s.id)).map((s) => s.name);
    if (names.length === state.students.length) return "Whole family";
    return names.join(" & ");
  };

  const readingLabel = (item: LoopItem): string | null => {
    if (!item.usesReadingSchedule) return null;
    const rs = state.readingSchedule;
    const entry = rs.entries[rs.position];
    return entry
      ? `${rs.playTitle} — ${entry.label}`
      : `${rs.playTitle} — finished`;
  };

  return (
    <Card>
      <CardTitle
        title={loop.name}
        subtitle={loop.cycles > 0 ? `Round ${loop.cycles + 1}` : undefined}
        action={
          canEdit && (
            <IconButton label={`Edit ${loop.name}`} onClick={() => setEditing(true)}>
              <Pencil size={17} />
            </IconButton>
          )
        }
      />

      {loop.items.length === 0 ? (
        <EmptyNote>
          An empty loop — {canEdit ? "tap the pencil to add subjects." : "check back soon."}
        </EmptyNote>
      ) : (
        <ol className="space-y-2">
          {loop.items.map((item, i) => {
            const isDone = i < loop.position;
            const isNext = i === loop.position;
            const reading = isNext ? readingLabel(item) : null;
            return (
              <li
                key={item.id}
                className={`rounded-xl px-3 py-2.5 ${
                  isNext ? "bg-gold-soft" : isDone ? "opacity-80" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        isDone
                          ? "bg-moss text-card"
                          : isNext
                          ? "border-2 border-gold bg-white/60 text-ink"
                          : "border border-line text-ink-soft"
                      }`}
                    >
                      {isDone ? <Check size={13} /> : i + 1}
                    </span>
                    <div className="min-w-0">
                      <p className={`text-sm truncate ${isNext ? "font-bold text-ink" : isDone ? "text-ink-soft line-through decoration-moss/60" : "text-ink"}`}>
                        {item.title}
                      </p>
                      <p className="text-xs text-ink-soft truncate">
                        {studentNames(item.studentIds)}
                        {reading && (
                          <span className="text-pine font-bold"> · {reading}</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {isNext && <Chip tone="gold">Up next</Chip>}
                    {isDone && !isNext && <Chip tone="moss">Done</Chip>}
                  </div>
                </div>

                {isNext && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-2 pl-9">
                    {item.resource && item.resource.type !== "note" && item.resource.url && (
                      <a
                        href={item.resource.url}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => {
                          if (item.usesReadingSchedule && canEdit) {
                            pendingAutoAdvance.current = true;
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-pill bg-bluey/15 px-3.5 py-1.5 text-xs font-bold text-bluey hover:bg-bluey/25"
                      >
                        <ExternalLink size={13} />
                        {item.resource.label || "Open resource"}
                      </a>
                    )}
                    {item.resource?.type === "note" && item.resource.note && (
                      <span className="inline-flex items-center gap-1.5 text-xs text-ink-soft">
                        <BookOpen size={13} /> {item.resource.note}
                      </span>
                    )}
                    {canEdit && (
                      <PillButton tone="pine" onClick={() => completeLoopItem(loop.id)}>
                        Mark done
                      </PillButton>
                    )}
                    {item.usesReadingSchedule && (
                      <span className="w-full text-[11px] text-ink-soft pl-0.5">
                        Opening the link and returning here marks this reading done automatically.
                      </span>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}

      <LoopEditor
        open={editing}
        onClose={() => setEditing(false)}
        loop={loop}
        onSave={saveLoop}
        onRemove={onRemove}
      />
    </Card>
  );
}

function LoopEditor({
  open,
  onClose,
  loop,
  onSave,
  onRemove,
}: {
  open: boolean;
  onClose: () => void;
  loop: Loop;
  onSave: (l: Loop) => void;
  onRemove?: () => void;
}) {
  const { state } = useStore();
  const [draft, setDraft] = useState<Loop>(loop);
  const [wasOpen, setWasOpen] = useState(false);
  if (open && !wasOpen) {
    setDraft(JSON.parse(JSON.stringify(loop)));
    setWasOpen(true);
  }
  if (!open && wasOpen) setWasOpen(false);

  const patchItem = (i: number, patch: Partial<LoopItem>) => {
    const items = [...draft.items];
    items[i] = { ...items[i], ...patch };
    setDraft({ ...draft, items });
  };

  const move = (i: number, dir: -1 | 1) => {
    const items = [...draft.items];
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    [items[i], items[j]] = [items[j], items[i]];
    setDraft({ ...draft, items });
  };

  return (
    <Modal open={open} onClose={onClose} title={`Edit ${loop.name}`} wide>
      <Field label="Loop name">
        <input
          className={inputCls}
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
        />
      </Field>

      <Field label="Up next position">
        <select
          className={inputCls}
          value={draft.position}
          onChange={(e) => setDraft({ ...draft, position: Number(e.target.value) })}
        >
          {draft.items.map((it, i) => (
            <option key={it.id} value={i}>
              {i + 1}. {it.title}
            </option>
          ))}
        </select>
      </Field>

      <div className="space-y-4 mb-4">
        {draft.items.map((item, i) => (
          <div key={item.id} className="rounded-card border border-line p-3">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold text-ink-soft w-5">{i + 1}.</span>
              <input
                className={inputCls}
                value={item.title}
                onChange={(e) => patchItem(i, { title: e.target.value })}
              />
              <IconButton label="Move up" onClick={() => move(i, -1)}>
                <ArrowUp size={15} />
              </IconButton>
              <IconButton label="Move down" onClick={() => move(i, 1)}>
                <ArrowDown size={15} />
              </IconButton>
              <IconButton
                label="Remove item"
                onClick={() => {
                  const items = draft.items.filter((x) => x.id !== item.id);
                  setDraft({
                    ...draft,
                    items,
                    position: Math.min(draft.position, Math.max(0, items.length - 1)),
                  });
                }}
              >
                <Trash2 size={15} />
              </IconButton>
            </div>

            <div className="mb-2">
              <span className="block text-xs font-bold text-ink-soft uppercase tracking-wide mb-1.5">
                Who
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => patchItem(i, { studentIds: [] })}
                  className={`rounded-pill px-3 py-1 text-xs font-bold ${
                    item.studentIds.length === 0
                      ? "bg-pine text-card"
                      : "bg-paper text-ink-soft"
                  }`}
                >
                  Whole family
                </button>
                {state.students.map((s) => {
                  const on = item.studentIds.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() =>
                        patchItem(i, {
                          studentIds: on
                            ? item.studentIds.filter((x) => x !== s.id)
                            : [...item.studentIds, s.id],
                        })
                      }
                      className={`rounded-pill px-3 py-1 text-xs font-bold ${
                        on ? "bg-moss text-card" : "bg-paper text-ink-soft"
                      }`}
                    >
                      {s.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-center gap-2 mb-2 text-xs font-bold text-ink-soft">
              <input
                type="checkbox"
                checked={!!item.usesReadingSchedule}
                onChange={(e) => patchItem(i, { usesReadingSchedule: e.target.checked })}
              />
              Pulls from the shared Shakespeare reading schedule
            </label>

            <ResourceFields
              value={item.resource}
              onChange={(r) => patchItem(i, { resource: r })}
            />
          </div>
        ))}
      </div>

      <PillButton
        tone="moss"
        onClick={() =>
          setDraft({
            ...draft,
            items: [
              ...draft.items,
              { id: uid(), title: "New subject", studentIds: [], resource: null },
            ],
          })
        }
      >
        <span className="inline-flex items-center gap-1"><Plus size={15} /> Add item</span>
      </PillButton>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <PillButton tone="ghost" onClick={() => setDraft({ ...draft, position: 0, cycles: 0 })}>
            Restart loop
          </PillButton>
          {onRemove && !loop.builtin && (
            <PillButton
              tone="danger"
              onClick={() => {
                onRemove();
                onClose();
              }}
            >
              Delete loop
            </PillButton>
          )}
        </div>
        <PillButton
          tone="pine"
          onClick={() => {
            onSave(draft);
            onClose();
          }}
        >
          Save changes
        </PillButton>
      </div>
    </Modal>
  );
}
