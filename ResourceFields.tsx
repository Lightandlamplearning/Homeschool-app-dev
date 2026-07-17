import type { Resource, ResourceType } from "@/lib/types";
import { uid } from "@/lib/types";
import { Field, inputCls } from "@/components/ui";

/** Small form for editing a single resource (link / pdf / video / note). */
export function ResourceFields({
  value,
  onChange,
}: {
  value: Resource | null | undefined;
  onChange: (r: Resource | null) => void;
}) {
  const r: Resource = value ?? { id: uid(), type: "link", label: "", url: "" };

  return (
    <div className="rounded-xl border border-line p-3 space-y-1">
      <Field label="Resource type">
        <select
          className={inputCls}
          value={value ? r.type : "none"}
          onChange={(e) => {
            const t = e.target.value;
            if (t === "none") onChange(null);
            else onChange({ ...r, type: t as ResourceType });
          }}
        >
          <option value="none">No resource</option>
          <option value="link">Link</option>
          <option value="video">Video</option>
          <option value="pdf">PDF</option>
          <option value="note">Note</option>
        </select>
      </Field>
      {value && (
        <>
          <Field label="Label">
            <input
              className={inputCls}
              placeholder="e.g. Map of Lewis and Clark's travels"
              value={r.label}
              onChange={(e) => onChange({ ...r, label: e.target.value })}
            />
          </Field>
          {r.type === "note" ? (
            <Field label="Note">
              <textarea
                className={inputCls}
                rows={3}
                value={r.note ?? ""}
                onChange={(e) => onChange({ ...r, note: e.target.value })}
              />
            </Field>
          ) : (
            <Field label="URL">
              <input
                className={inputCls}
                placeholder="https://…"
                value={r.url ?? ""}
                onChange={(e) => onChange({ ...r, url: e.target.value })}
              />
            </Field>
          )}
        </>
      )}
    </div>
  );
}
