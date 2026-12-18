# Repday Requirements

## Weekly plan

- The plan covers Monday through Saturday. Sunday is shown as a rest day and is not a plan-editing day.
- The user can add an exercise name and body-part category to any weekday, and remove an exercise.
- A weekday's body-part list is derived from the categories of its planned exercises; it is not maintained separately and cannot drift out of sync.
- Exercise and category labels are trimmed and required. Repeated exercise names are allowed because users may intentionally repeat a movement with a different category.
- An illustrative editable routine may be present on first run, but the app clearly identifies it as a sample. User edits replace browser-stored sample data.

## Workout session

- The user can choose any Monday–Saturday day and view that day's planned body parts and exercises.
- Each exercise can be checked off individually. Session progress is visible and changes immediately.
- In-progress checks persist by local calendar date and weekday in local browser storage.
- The user explicitly saves a session when ready. Save records the local calendar date, weekday, body-part labels, and checked exercise names. Saving early is permitted; only checked exercises are recorded.
- Saving again for the same weekday and date updates that date's saved entry rather than creating accidental duplicate daily records.
- A saved session is a historical snapshot: later edits to the weekly plan do not change old records.

## History and persistence

- Saved sessions appear in reverse chronological order with date, day, body parts, and exercises completed.
- The user may remove an individual history entry.
- Plan, in-progress checks, and history are stored in `localStorage`; no sign-in or hosted database is required. Data remains in this browser on this device and does not automatically sync across browsers or devices.
- Invalid or unavailable browser storage must not crash the app; fall back to usable in-memory defaults and display an understandable persistence notice when storage cannot be used.

## Presentation and interaction

- The interface is responsive for desktop and mobile, with a dark palette centered on black, graphite, and bright yellow.
- Use polished but quick animation for navigation, checkmarks, progress, and list entry. Respect reduced-motion preferences.
- Controls have accessible labels, keyboard focus indicators, and adequate contrast.
- Provide a plan view, workout view, and dated history view in one app shell.
