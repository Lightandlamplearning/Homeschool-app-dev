# Morning Loop

A warm, calm daily-rhythm planner for a homeschooling family — one parent with
full edit access, four kids who browse their own tab. No accounts: the app
opens straight to the Home screen on any device.

Built to match the planning documents (02–06): feature spec, screens & flows,
data model, and design guide.

## What's inside

- **Home ("Today")** — greeting, day counter (Day X of 180), monthly progress,
  student picker, Daily Bible Reading checklist, Hymn/Folk Song rotation
  (hymn Mon/Wed/Fri, folk song Tue/Thu), Morning Time Loop, Lunch Time Loop,
  Nature Study placeholder, and today's attendance toggle.
- **Loops** advance on completion, not by calendar date — a skipped day never
  breaks the rhythm. Shakespeare Reading 1 & 2 share one ordered reading
  schedule; opening the Hoopla link and returning to the app auto-advances it
  (Page Visibility API).
- **Student tabs** — books grouped by subject, seeded from the real
  AmblesideOnline booklists (Year 8 Lite, Year 5, Year 3.5, Year 2). Tap a book
  to see its resources (link / PDF / video / note). Parent can add, edit,
  remove everything.
- **Attendance** — full tappable calendar, every day past or present cycles
  whole → half → off → unmarked. Two half days count as one whole day.
  Stat cards and a plain-language pacing note.
- **Portfolio** — add a photo, pick its subfolder (Whole Family or a student),
  browse and filter the gallery. Photos are stored on-device; each subfolder
  can link to its matching Google Drive folder.
- **Reports** — printable summaries (attendance totals, subjects & books,
  date range) with a history of past reports.
- **Reminders** — quarterly report-card reminders (every 9 weeks from the
  first day of attendance) plus a one-time wrap-up when the last day is marked,
  delivered through the in-app notification bell.
- **Customization** — kid mode (view-only), custom loops and checklists,
  editable students/avatars, portfolio folders, greeting, term label, yearly
  target, monthly goal, and a live theme editor for the whole palette.

## Run it

```bash
npm install
npm run dev        # local dev server
npm run build      # production build
npm run typecheck  # TypeScript check
```

## Where data lives

All persistence flows through one adapter: `src/lib/storage.ts`
(localStorage for app state, IndexedDB for photos). To add cross-device sync,
implement the same `StorageAdapter` interface against Supabase — nothing else
in the app changes. See `LOVABLE_HANDOFF.md` for the exact steps and prompts.

## Design

Cottagecore homeschool planner, per the design guide: Fraunces for headings,
Nunito for body, pine/moss/gold palette on a soft paper background, pill
buttons, rounded cards, soft shadows, no emoji anywhere in the interface.
Fully responsive — equal priority for phone, iPad, and desktop.
