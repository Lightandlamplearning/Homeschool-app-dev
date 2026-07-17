import { useEffect, useRef, useState } from "react";
import { Camera, ExternalLink, FolderOpen, Trash2, Upload } from "lucide-react";
import type { PortfolioEntry } from "@/lib/types";
import { uid } from "@/lib/types";
import { useStore } from "@/store/AppStore";
import { Card, CardTitle, EmptyNote, Field, Modal, PillButton, inputCls } from "@/components/ui";
import { compressImage, storage } from "@/lib/storage";
import { todayISO } from "@/lib/dates";

/**
 * Portfolio photo log. Photos are stored locally (IndexedDB) and tagged to a
 * subfolder (Whole Family or one student). Each subfolder can link to its
 * matching Google Drive folder — the "Open in Drive" button is the integration
 * point for a future direct-upload flow (see LOVABLE_HANDOFF.md).
 */
export function PortfolioPage() {
  const { state, canEdit, addPortfolioEntry, removePortfolioEntry } = useStore();
  const [filter, setFilter] = useState<string>("all");
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const entries = state.portfolio.filter(
    (p) => filter === "all" || p.folderId === filter
  );
  const folderName = (id: string) =>
    state.portfolioFolders.find((f) => f.id === id)?.name ?? "—";
  const activeFolder = state.portfolioFolders.find((f) => f.id === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold text-pine">Portfolio</h1>
          <p className="text-ink-soft mt-1">
            A photo log of schoolwork, projects, and field trips.
          </p>
        </div>
        {canEdit && (
          <>
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setPendingFile(f);
                e.target.value = "";
              }}
            />
            <PillButton tone="pine" onClick={() => fileInput.current?.click()}>
              <span className="inline-flex items-center gap-1.5"><Camera size={15} /> Add photo</span>
            </PillButton>
          </>
        )}
      </div>

      {/* Filter chips */}
      <div className="flex flex-wrap gap-2">
        <FilterChip label="All" active={filter === "all"} onClick={() => setFilter("all")} />
        {state.portfolioFolders.map((f) => (
          <FilterChip
            key={f.id}
            label={f.name}
            active={filter === f.id}
            onClick={() => setFilter(f.id)}
          />
        ))}
      </div>

      {activeFolder?.driveUrl && (
        <a
          href={activeFolder.driveUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-bluey hover:underline"
        >
          <ExternalLink size={14} /> Open the {activeFolder.name} folder in Google Drive
        </a>
      )}

      {entries.length === 0 ? (
        <EmptyNote>
          No photos {filter !== "all" ? `for ${folderName(filter)} ` : ""}yet
          {canEdit ? " — tap Add photo to start the log." : "."}
        </EmptyNote>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {entries.map((p) => (
            <PortfolioTile
              key={p.id}
              entry={p}
              folderName={folderName(p.folderId)}
              canEdit={canEdit}
              onRemove={() => removePortfolioEntry(p.id)}
            />
          ))}
        </div>
      )}

      {pendingFile && (
        <UploadModal
          file={pendingFile}
          onClose={() => setPendingFile(null)}
          onSave={async (folderId, caption) => {
            const blob = await compressImage(pendingFile);
            const imageKey = `img-${uid()}`;
            await storage.putImage(imageKey, blob);
            addPortfolioEntry({
              id: uid(),
              dateISO: todayISO(),
              folderId,
              caption,
              imageKey,
            });
            setPendingFile(null);
          }}
        />
      )}
    </div>
  );
}

function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-pill px-3.5 py-1.5 text-xs font-bold transition-colors ${
        active ? "bg-pine text-card" : "bg-card text-ink-soft hover:bg-moss-soft hover:text-pine"
      }`}
    >
      {label}
    </button>
  );
}

function PortfolioTile({
  entry,
  folderName,
  canEdit,
  onRemove,
}: {
  entry: PortfolioEntry;
  folderName: string;
  canEdit: boolean;
  onRemove: () => void;
}) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let revoked: string | null = null;
    storage.getImage(entry.imageKey).then((blob) => {
      if (blob) {
        revoked = URL.createObjectURL(blob);
        setUrl(revoked);
      }
    });
    return () => {
      if (revoked) URL.revokeObjectURL(revoked);
    };
  }, [entry.imageKey]);

  return (
    <figure className="group relative overflow-hidden rounded-card bg-card shadow-soft">
      {url ? (
        <img src={url} alt={entry.caption || folderName} className="aspect-square w-full object-cover" />
      ) : (
        <div className="aspect-square w-full bg-moss-soft" />
      )}
      <figcaption className="p-2.5">
        <p className="text-xs font-bold text-ink truncate">{entry.caption || folderName}</p>
        <p className="text-[11px] text-ink-soft">
          {folderName} · {entry.dateISO}
        </p>
      </figcaption>
      {canEdit && (
        <button
          type="button"
          onClick={onRemove}
          aria-label="Delete photo"
          className="absolute top-2 right-2 hidden group-hover:flex h-8 w-8 items-center justify-center rounded-full bg-ink/60 text-card hover:bg-ink"
        >
          <Trash2 size={14} />
        </button>
      )}
    </figure>
  );
}

function UploadModal({
  file,
  onClose,
  onSave,
}: {
  file: File;
  onClose: () => void;
  onSave: (folderId: string, caption: string) => Promise<void>;
}) {
  const { state } = useStore();
  const [folderId, setFolderId] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    const u = URL.createObjectURL(file);
    setPreview(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  return (
    <Modal open onClose={onClose} title="Which folder does this belong to?">
      {preview && (
        <img src={preview} alt="Preview" className="mb-4 max-h-52 w-full rounded-xl object-cover" />
      )}
      <div className="mb-4 grid grid-cols-2 gap-2">
        {state.portfolioFolders.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFolderId(f.id)}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-3 text-sm font-bold transition-colors ${
              folderId === f.id
                ? "bg-pine text-card"
                : "bg-paper text-ink hover:bg-moss-soft"
            }`}
          >
            <FolderOpen size={16} /> {f.name}
          </button>
        ))}
      </div>
      <Field label="Caption (optional)">
        <input
          className={inputCls}
          placeholder="e.g. Nature journal — red-tailed hawk"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
        />
      </Field>
      <div className="flex justify-end">
        <PillButton
          tone="pine"
          disabled={!folderId || saving}
          onClick={async () => {
            if (!folderId) return;
            setSaving(true);
            await onSave(folderId, caption.trim());
          }}
        >
          <span className="inline-flex items-center gap-1.5">
            <Upload size={15} /> {saving ? "Saving…" : "Save to portfolio"}
          </span>
        </PillButton>
      </div>
    </Modal>
  );
}
