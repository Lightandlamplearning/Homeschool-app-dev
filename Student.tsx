import { useMemo, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { ChevronDown, ChevronUp, ExternalLink, FileText, Pencil, Plus, StickyNote, Trash2, Video } from "lucide-react";
import type { Book, Resource } from "@/lib/types";
import { uid } from "@/lib/types";
import { useStore } from "@/store/AppStore";
import { Card, CardTitle, Chip, EmptyNote, Field, IconButton, Modal, PillButton, inputCls } from "@/components/ui";
import { StudentPicker } from "@/components/StudentPicker";
import { ResourceFields } from "@/components/ResourceFields";

const SUBJECT_ORDER = [
  "Bible",
  "History & Biography",
  "Geography",
  "Citizenship & Government",
  "Literature",
  "Poetry",
  "Science & Nature",
  "Free Reads",
];

export function StudentIndexPage() {
  const { state } = useStore();
  const first = state.students[0];
  if (!first) return <EmptyNote>No students yet — add one in Settings.</EmptyNote>;
  return <Navigate to={`/student/${first.id}`} replace />;
}

export function StudentPage() {
  const { id } = useParams();
  const { state, canEdit, saveBook, removeBook } = useStore();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [isNew, setIsNew] = useState(false);

  const student = state.students.find((s) => s.id === id);
  const books = useMemo(
    () =>
      state.books
        .filter((b) => b.studentId === id)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [state.books, id]
  );

  if (!student) return <Navigate to="/students" replace />;

  const bySubject = new Map<string, Book[]>();
  for (const b of books) {
    const list = bySubject.get(b.subject) ?? [];
    list.push(b);
    bySubject.set(b.subject, list);
  }
  const subjects = [
    ...SUBJECT_ORDER.filter((s) => bySubject.has(s)),
    ...[...bySubject.keys()].filter((s) => !SUBJECT_ORDER.includes(s)),
  ];

  const term = books[0]?.term ?? "This term";

  return (
    <div className="space-y-5">
      <Card>
        <StudentPicker compact />
      </Card>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold text-pine">{student.name}</h1>
          <p className="text-ink-soft mt-1">{student.yearLabel}</p>
        </div>
        <div className="flex items-center gap-2">
          <Chip tone="moss">
            {books.length} {books.length === 1 ? "book" : "books"} · {term}
          </Chip>
          {canEdit && (
            <PillButton
              tone="pine"
              onClick={() => {
                setIsNew(true);
                setEditingBook({
                  id: uid(),
                  studentId: student.id,
                  title: "",
                  author: "",
                  subject: "Literature",
                  term,
                  sortOrder: books.length + 1,
                  resources: [],
                });
              }}
            >
              <span className="inline-flex items-center gap-1"><Plus size={15} /> Add book</span>
            </PillButton>
          )}
        </div>
      </div>

      {books.length === 0 && (
        <EmptyNote>No books for this term yet.</EmptyNote>
      )}

      {subjects.map((subject) => (
        <Card key={subject}>
          <CardTitle title={subject} />
          <ul className="divide-y divide-line">
            {(bySubject.get(subject) ?? []).map((book) => {
              const open = expanded === book.id;
              return (
                <li key={book.id} className="py-1">
                  <button
                    type="button"
                    onClick={() => setExpanded(open ? null : book.id)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl px-2 py-2.5 text-left hover:bg-paper"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-ink">{book.title}</p>
                      {book.author && (
                        <p className="text-xs text-ink-soft">{book.author}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {book.resources.length > 0 && (
                        <Chip tone="blue">{book.resources.length}</Chip>
                      )}
                      {open ? <ChevronUp size={16} className="text-ink-soft" /> : <ChevronDown size={16} className="text-ink-soft" />}
                    </div>
                  </button>

                  {open && (
                    <div className="px-2 pb-3">
                      {book.resources.length === 0 ? (
                        <p className="text-xs text-ink-soft px-2 py-1.5">
                          No resources attached yet.
                        </p>
                      ) : (
                        <ul className="space-y-1.5 mt-1">
                          {book.resources.map((r) => (
                            <ResourceRow key={r.id} resource={r} />
                          ))}
                        </ul>
                      )}
                      {canEdit && (
                        <div className="mt-2 flex gap-2">
                          <PillButton
                            tone="moss"
                            onClick={() => {
                              setIsNew(false);
                              setEditingBook(JSON.parse(JSON.stringify(book)));
                            }}
                          >
                            <span className="inline-flex items-center gap-1"><Pencil size={13} /> Edit book</span>
                          </PillButton>
                        </div>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
      ))}

      {editingBook && (
        <BookEditor
          book={editingBook}
          isNew={isNew}
          onClose={() => setEditingBook(null)}
          onSave={(b) => {
            saveBook(b);
            setEditingBook(null);
          }}
          onRemove={() => {
            removeBook(editingBook.id);
            setEditingBook(null);
          }}
        />
      )}
    </div>
  );
}

function ResourceRow({ resource }: { resource: Resource }) {
  const icon =
    resource.type === "video" ? <Video size={14} /> :
    resource.type === "pdf" ? <FileText size={14} /> :
    resource.type === "note" ? <StickyNote size={14} /> :
    <ExternalLink size={14} />;

  if (resource.type === "note") {
    return (
      <li className="flex items-start gap-2 rounded-xl bg-paper px-3 py-2 text-sm text-ink">
        <span className="mt-0.5 text-ink-soft">{icon}</span>
        <span>
          <span className="font-bold">{resource.label}</span>
          {resource.note && <span className="text-ink-soft"> — {resource.note}</span>}
        </span>
      </li>
    );
  }
  return (
    <li>
      <a
        href={resource.url}
        target="_blank"
        rel="noreferrer"
        className="flex items-center gap-2 rounded-xl bg-bluey/10 px-3 py-2 text-sm font-bold text-bluey hover:bg-bluey/20"
      >
        {icon}
        {resource.label || resource.url}
      </a>
    </li>
  );
}

function BookEditor({
  book,
  isNew,
  onClose,
  onSave,
  onRemove,
}: {
  book: Book;
  isNew: boolean;
  onClose: () => void;
  onSave: (b: Book) => void;
  onRemove: () => void;
}) {
  const [draft, setDraft] = useState<Book>(book);

  return (
    <Modal open onClose={onClose} title={isNew ? "Add a book" : "Edit book"} wide>
      <Field label="Title">
        <input
          className={inputCls}
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
        />
      </Field>
      <div className="grid sm:grid-cols-2 gap-x-3">
        <Field label="Author">
          <input
            className={inputCls}
            value={draft.author}
            onChange={(e) => setDraft({ ...draft, author: e.target.value })}
          />
        </Field>
        <Field label="Subject group">
          <input
            className={inputCls}
            list="subject-options"
            value={draft.subject}
            onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
          />
          <datalist id="subject-options">
            {SUBJECT_ORDER.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </Field>
        <Field label="Term">
          <input
            className={inputCls}
            value={draft.term}
            onChange={(e) => setDraft({ ...draft, term: e.target.value })}
          />
        </Field>
        <Field label="Sort order">
          <input
            className={inputCls}
            type="number"
            value={draft.sortOrder}
            onChange={(e) => setDraft({ ...draft, sortOrder: Number(e.target.value) })}
          />
        </Field>
      </div>

      <span className="block text-xs font-bold text-ink-soft uppercase tracking-wide mb-2">
        Resources
      </span>
      <div className="space-y-3 mb-3">
        {draft.resources.map((r, i) => (
          <div key={r.id} className="relative">
            <ResourceFields
              value={r}
              onChange={(next) => {
                const resources = [...draft.resources];
                if (next === null) resources.splice(i, 1);
                else resources[i] = next;
                setDraft({ ...draft, resources });
              }}
            />
            <IconButton
              label="Remove resource"
              className="absolute top-2 right-2"
              onClick={() =>
                setDraft({
                  ...draft,
                  resources: draft.resources.filter((x) => x.id !== r.id),
                })
              }
            >
              <Trash2 size={15} />
            </IconButton>
          </div>
        ))}
      </div>
      <PillButton
        tone="moss"
        onClick={() =>
          setDraft({
            ...draft,
            resources: [
              ...draft.resources,
              { id: uid(), type: "link", label: "", url: "" },
            ],
          })
        }
      >
        <span className="inline-flex items-center gap-1"><Plus size={15} /> Add resource</span>
      </PillButton>

      <div className="mt-5 flex items-center justify-between gap-3">
        {!isNew ? (
          <PillButton tone="danger" onClick={onRemove}>
            Delete book
          </PillButton>
        ) : (
          <span />
        )}
        <PillButton
          tone="pine"
          disabled={!draft.title.trim()}
          onClick={() => onSave(draft)}
        >
          {isNew ? "Add book" : "Save changes"}
        </PillButton>
      </div>
    </Modal>
  );
}
