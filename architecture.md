# Repday — Architecture & Design

## Product and architecture

Repday is a responsive, local-first workout tracker. The standard React/Express/tRPC/Drizzle starter is configured with no hosted server or database; all application data is persisted in the browser's `localStorage`, so no sign-in or external account is needed. React owns navigation and interactions. A small typed storage module loads, validates, and persists the weekly plan, in-progress exercise checks, and dated saved-session snapshots. Weekday plan data is shared consistently across the workout and plan views. A saved session is a point-in-time snapshot, so later plan edits do not rewrite workout history.

The app has three views: Workout, Plan, and History. The workout screen focuses on the selected Mon–Sat day, displays body parts derived from that day's exercise categories, supports individual completion toggles, and saves the checked exercises with the current local date. The plan screen lets the user add and remove exercises with a body-part category per day. History lists saved sessions in reverse chronological order and supports reviewing and deleting a session. On Sundays the workout screen defaults to Monday; all six days remain selectable.

## Confirmed design

**Design Movement:** Contemporary training-log editorial with industrial gym-console cues.

**Core Principles:** Focused, legible sessions; unmistakable day and completion states; user-controlled routines; purposeful motion that reinforces progress.

**Color Philosophy:** Near-black surfaces keep attention on the plan; cool graphite panels add depth; acid yellow is the energetic, ownable color for primary actions and progress; restrained sage indicates a finished session. Text uses warm white and muted gray for calm contrast.

**Layout Paradigm:** A compact, persistent left rail anchors a broad content canvas. The day's session gets an asymmetric feature panel and horizontal weekday selector; exercise rows provide a clear vertical action path. The plan and history views use the same shell and consistent day grouping. On narrow screens the rail becomes a bottom bar and the day selector remains horizontally scrollable.

**Signature Elements:** Small lime session-status marks; slanted/condensed numeric and heading typography; a fine-grid/radial-glow texture used only as subtle atmospheric detail.

**Interaction Philosophy:** Every action gives immediate feedback. Exercise rows visibly settle into a completed state; the progress indicator animates toward completion; plan changes save as they happen; destructive history removal is clearly separated from routine editing. Keyboard focus and reduced-motion preferences are respected.

**Animation:** Use short, ease-out transitions (roughly 160–240 ms) for hover, active, and view changes, gentle staggered entry for lists, spring-like check marks and progress, and a restrained ambient glow. Avoid motion that delays the checklist; honor `prefers-reduced-motion`.

**Typography System:** Barlow Condensed for display headings, day abbreviations, and large workout numerals; DM Sans for labels, controls, and body text. Use appropriate system sans-serif fallbacks if web fonts are unavailable. Use uppercase only for compact labels and rely on size/weight rather than all-caps for body copy.

**Brand Essence:** A confident personal training log that turns a weekly split into a clear daily checklist. Personality: disciplined, energetic, direct.

**Brand Voice:** Compact, encouraging, matter-of-fact. Examples: “One set at a time.” “Session saved. Showed up and got it done.”

**Wordmark & Logo:** REP / DAY logotype paired with a compact acid-yellow linked-bar/plate mark, legible in a narrow rail.

**Signature Brand Color:** Acid yellow `#D9FF3F`.

## Technical notes

- Types: `Exercise`, `DayPlan`, and immutable `WorkoutSession` snapshots.
- Stable exercise IDs permit individual checks and removal without name collisions.
- A session contains its ISO local calendar date, weekday, body-part labels, and completed exercise-name snapshots.
- Each active day's checks are stored under its local date to restore an in-progress session after reload.
- A replaceable sample weekly split makes the first run useful while remaining fully editable; sample state is marked in the interface.
- No remote APIs, accounts, or media assets are needed. Fine-grid and highlight textures are CSS, in keeping with the dashboard-focused design.
