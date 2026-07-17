# Getting this app into Lovable (handoff guide)

This project is built on Lovable's native stack — Vite + React + TypeScript +
Tailwind, single `package.json` at the root — so Lovable can import and edit it
directly.

## Step 1 — Put the code on GitHub

1. Create a new GitHub repository (e.g. `morning-loop`), private is fine.
2. Upload this folder's contents to it (drag-and-drop on github.com works:
   "uploading an existing file" → drop everything except `node_modules`).
   Or from a terminal:
   ```bash
   git init && git add -A && git commit -m "Morning Loop v1"
   git remote add origin https://github.com/YOUR-USERNAME/morning-loop.git
   git push -u origin main
   ```

## Step 2 — Import into Lovable

1. In Lovable: **New Project → Import from GitHub**.
2. Authorize the Lovable GitHub App and grant it access to the repo.
3. Lovable reads the repo, installs dependencies, and boots a live preview.

From here she can fine-tune anything by chatting with Lovable.

## Step 3 (recommended) — Cross-device sync via Supabase

Right now data is saved per-device (localStorage + IndexedDB) through one
clean adapter: `src/lib/storage.ts`. The two iPads and the phone each keep
their own copy until this step is done.

In Lovable, connect Supabase (Integrations → Supabase), then paste this
prompt:

> The app persists everything through the `StorageAdapter` interface in
> `src/lib/storage.ts` (methods: loadState, saveState, putImage, getImage,
> deleteImage). Create a Supabase-backed adapter with the same interface and
> swap it in as the exported `storage` object. Use a single `family_state`
> table (id, state jsonb, updated_at) holding the whole AppState JSON for this
> one-family app — no auth, one shared row. Store portfolio images in a public
> Supabase Storage bucket named `portfolio`, keyed by the existing imageKey.
> Keep the LocalAdapter as a fallback if the network is unavailable. Do not
> change any other file.

That single change makes every device share the same data.

## Step 4 (optional) — Real Google Drive uploads for the Portfolio

The Portfolio currently stores photos in the app and offers an "Open in
Drive" link per subfolder (paste the real folder links in Settings →
Portfolio folders). For true direct-to-Drive uploads, ask Lovable to add a
Supabase Edge Function that uses a Google service account with access to the
Portfolio folder — the UI's integration point is the `onSave` handler in
`src/pages/Portfolio.tsx`.

## Fine-tuning prompts she may want on day one

- "Fill in the hymn and folk song list for Weeks 1–12 from AO's 2026–2027
  rotation" (then paste titles + YouTube links).
- "Change the greeting to say Good morning, [family name]."
- "Add Term 2 book lists for each student" (paste the lists).
- "Add a PIN screen that protects parent mode" (Phase 2 in the spec).
- "Add a search bar that finds any resource across all students" (Phase 2).

## Map of the code

| Area | File(s) |
|---|---|
| Data model & types | `src/lib/types.ts` |
| Seed data (AO booklists, loops) | `src/lib/seed.ts` |
| Persistence (swap point) | `src/lib/storage.ts` |
| App state & actions | `src/store/AppStore.tsx` |
| Attendance math & reminders | `src/lib/attendance.ts` |
| Screens | `src/pages/*.tsx` |
| Cards & editors | `src/components/*.tsx` |
| Palette & fonts | `tailwind.config.ts`, `src/index.css` |
