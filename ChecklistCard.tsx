import { useState } from "react";
import { ArrowDown, ArrowUp, Check, Pencil, Plus, RotateCcw, Trash2, Undo2 } from "lucide-react";
import type { Checklist } from "@/lib/types";
import { uid } from "@/lib/types";
import { useStore } from "@/store/AppStore";
import { Card, CardTitle, Chip, EmptyNote, IconButton, Modal, PillButton, inputCls } from "@/components/ui";

/**
 * Ordered checklist card (Daily Bible Reading, Nature Study, custom lists).
 * Not tied to weekdays — checking a row off reveals the next one.
 */
export function ChecklistCard({ checklist, onRemove }: { checklist: Checklist; onRemove?: () => void }) {
  const { canEdit, checkOffChecklist, uncheckChecklist, saveChecklist } = useStore();
  const [editing, setEditing] = useState(false);

  const { entries, position } = checklist;
  const done = entries.slice(Math.max(0, position - 2), position);
  const current = entries[position];
  const remaining = entries.length - position - 1;

  return (
    <Card>
      <CardTitle
        title={checklist.name}
        subtitle={
          entries.length > 0
            ? `${position} of ${entries.length} complete`
            : undefined
        }
        action={
          canEdit && (
            <IconButton label={`Edit ${checklist.name}`} onClick={() => setEditing(true)}>
              <Pencil size={17} />
            </IconButton>
          )
        }
      />

      {entries.length === 0 ? (
        <EmptyNote>
          Nothing here yet — {canEdit ? "tap the pencil to add entries." : "check back soon."}
        </EmptyNote>
      ) : (
        <ul className="space-y-2">
          {done.map((e) => (
            <li
              key={e.id}
              className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-ink-soft"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-moss text-card">
                <Check size={14} />
              </span>
              <span className="line-through decoration-moss/60">{e.label}</span>
            </li>
          ))}
          {current ? (
            <li className="flex items-center justify-between gap-3 rounded-xl bg-gold-soft px-3 py-2.5">
              <div className="flex items-center gap-3">
                <span className="h-6 w-6 rounded-full border-2 border-gold bg-white/60" />
                <span className="text-sm font-bold text-ink">{current.label}</span>
              </div>
              <div className="flex items-center gap-1">
                <Chip tone="gold">Up next</Chip>
                {canEdit && (
                  <PillButton tone="pine" onClick={() => checkOffChecklist(checklist.id)}>
                    Done
                  </PillButton>
                )}
              </div>
            </li>
          ) : (
            <li className="rounded-xl bg-moss-soft px-4 py-3 text-sm font-bold text-pine">
              All finished — a whole list well read.
            </li>
          )}
          {remaining > 0 && (
            <li className="px-3 text-xs text-ink-soft">
              {remaining} more {remaining === 1 ? "entry" : "entries"} after this
            </li>
          )}
        </ul>
      )}

      {canEdit && entries.length > 0 && position > 0 && (
        <button
          type="button"
          onClick={() => uncheckChecklist(checklist.id)}
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-ink-soft hover:text-pine"
        >
          <Undo2 size={13} /> Undo last check-off
        </button>
      )}

      <ChecklistEditor
        open={editing}
        onClose={() => setEditing(false)}
        checklist={checklist}
        onSave={saveChecklist}
        onRemove={onRemove}
      />
    </Card>
  );
}

function ChecklistEditor({
  open,
  onClose,
  checklist,
  onSave,
  onRemove,
}: {
  open: boolean;
  onClose: () => void;
  checklist: Checklist;
  onSave: (cl: Checklist) => void;
  onRemove?: () => void;
}) {
  const [draft, setDraft] = useState<Checklist>(checklist);
  const [newEntry, setNewEntry] = useState("");

  // Refresh draft each time the modal opens.
  const [wasOpen, setWasOpen] = useState(false);
  if (open && !wasOpen) {
    setDraft(JSON.parse(JSON.stringify(checklist)));
    setWasOpen(true);
  }
  if (!open && wasOpen) setWasOpen(false);

  const move = (i: number, dir: -1 | 1) => {
    const entries = [...draft.entries];
    const j = i + dir;
    if (j < 0 || j >= entries.length) return;
    [entries[i], entries[j]] = [entries[j], entries[i]];
    setDraft({ ...draft, entries });
  };

  return (
    <Modal open={open} onClose={onClose} title={`Edit ${checklist.name}`} wide>
      <label className="block mb-4">
        <span className="block text-xs font-bold text-ink-soft uppercase tracking-wide mb-1">List name</span>
        <input
          className={inputCls}
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
        />
      </label>

      <div className="space-y-2 mb-4">
        {draft.entries.map((e, i) => (
          <div key={e.id} className="flex items-center gap-2">
            <span className="w-6 text-right text-xs text-ink-soft">{i + 1}.</span>
            <input
              className={inputCls}
              value={e.label}
              onChange={(ev) => {
                const entries = [...draft.entries];
                entries[i] = { ...e, label: ev.target.value };
                setDraft({ ...draft, entries });
              }}
            />
            <IconButton label="Move up" onClick={() => move(i, -1)}>
              <ArrowUp size={15} />
            </IconButton>
            <IconButton label="Move down" onClick={() => move(i, 1)}>
              <ArrowDown size={15} />
            </IconButton>
            <IconButton
              label="Remove entry"
              onClick={() => {
                const entries = draft.entries.filter((x) => x.id !== e.id);
                setDraft({
                  ...draft,
                  entries,
                  position: Math.min(draft.position, entries.length),
                });
              }}
            >
              <Trash2 size={15} />
            </IconButton>
          </div>
        ))}
      </div>

      <form
        className="flex gap-2 mb-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!newEntry.trim()) return;
          setDraft({
            ...draft,
            entries: [...draft.entries, { id: uid(), label: newEntry.trim() }],
          });
          setNewEntry("");
        }}
      >
        <input
          className={inputCls}
          placeholder="Add an entry, e.g. Genesis 48"
          value={newEntry}
          onChange={(e) => setNewEntry(e.target.value)}
        />
        <PillButton tone="moss" type="submit">
          <span className="inline-flex items-center gap-1"><Plus size={15} /> Add</span>
        </PillButton>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <PillButton
            tone="ghost"
            onClick={() => setDraft({ ...draft, position: 0 })}
          >
            <span className="inline-flex items-center gap-1.5"><RotateCcw size={14} /> Reset progress</span>
          </PillButton>
          {onRemove && !checklist.builtin && (
            <PillButton
              tone="danger"
              onClick={() => {
                onRemove();
                onClose();
              }}
            >
              Delete list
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
