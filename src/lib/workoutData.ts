export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
export type Weekday = (typeof WEEKDAYS)[number];

export const BODY_PART_SUGGESTIONS = [
  "Chest", "Back", "Shoulders", "Arms", "Biceps", "Triceps", "Legs", "Abs"
];

export interface Exercise {
  id: string;
  name: string;
  bodyPart: string;
}

export interface WorkoutSession {
  id: string;
  date: string;
  weekday: Weekday;
  bodyParts: string[];
  exercises: string[];
}

export interface WorkoutData {
  plans: Record<Weekday, Exercise[]>;
  checks: Record<string, string[]>;
  sessions: WorkoutSession[];
  samplePlan: boolean;
}

export const STORAGE_KEY = "repday.workout-data.v1";

function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? `ex-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function exercise(name: string, bodyPart: string): Exercise {
  return { id: makeId(), name, bodyPart };
}

export function createStarterData(): WorkoutData {
  return {
    samplePlan: false,
    checks: {},
    sessions: [],
    plans: {
      Monday: [
        exercise("Barbell bench press", "Chest"),
        exercise("Incline dumbbell press", "Chest"),
        exercise("Seated shoulder press", "Shoulders"),
        exercise("Cable triceps pushdown", "Triceps"),
      ],
      Tuesday: [
        exercise("Lat pulldown", "Back"),
        exercise("Seated cable row", "Back"),
        exercise("Face pulls", "Shoulders"),
        exercise("Dumbbell curls", "Biceps"),
      ],
      Wednesday: [
        exercise("Goblet squat", "Quads"),
        exercise("Romanian deadlift", "Hamstrings"),
        exercise("Hip thrust", "Glutes"),
        exercise("Standing calf raise", "Calves"),
      ],
      Thursday: [
        exercise("Dumbbell chest press", "Chest"),
        exercise("Single-arm dumbbell row", "Back"),
        exercise("Lateral raises", "Shoulders"),
        exercise("Plank", "Core"),
      ],
      Friday: [
        exercise("Leg press", "Quads"),
        exercise("Seated leg curl", "Hamstrings"),
        exercise("Walking lunges", "Glutes"),
        exercise("Dead bug", "Core"),
      ],
      Saturday: [
        exercise("Hammer curls", "Biceps"),
        exercise("Overhead triceps extension", "Triceps"),
        exercise("Cable crunch", "Abs"),
        exercise("Easy incline walk", "Cardio"),
      ],
    },
  };
}

export function makeSessionKey(date: string, weekday: Weekday) {
  return `${date}::${weekday}`;
}

export function toLocalISODate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function todayWeekday(): Weekday {
  const weekday = new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(new Date());
  return WEEKDAYS.includes(weekday as Weekday) ? (weekday as Weekday) : "Monday";
}

export function formatLongDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" })
    .format(new Date(year, month - 1, day));
}

function isWeekday(value: unknown): value is Weekday {
  return typeof value === "string" && WEEKDAYS.includes(value as Weekday);
}

function normalizeExercise(value: unknown): Exercise | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Partial<Exercise>;
  if (typeof candidate.name !== "string" || typeof candidate.bodyPart !== "string") return null;
  return {
    id: typeof candidate.id === "string" ? candidate.id : makeId(),
    name: candidate.name.trim(),
    bodyPart: candidate.bodyPart.trim(),
  };
}

function normalizeSession(value: unknown): WorkoutSession | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Partial<WorkoutSession>;
  if (typeof candidate.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(candidate.date) || !isWeekday(candidate.weekday)) return null;
  return {
    id: typeof candidate.id === "string" ? candidate.id : makeSessionKey(candidate.date, candidate.weekday),
    date: candidate.date,
    weekday: candidate.weekday,
    bodyParts: Array.isArray(candidate.bodyParts) ? candidate.bodyParts.filter((part): part is string => typeof part === "string") : [],
    exercises: Array.isArray(candidate.exercises) ? candidate.exercises.filter((name): name is string => typeof name === "string") : [],
  };
}

export function loadWorkoutData(): { data: WorkoutData; storageAvailable: boolean } {
  const starter = createStarterData();
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return { data: starter, storageAvailable: true };
    const parsed = JSON.parse(saved) as Partial<WorkoutData>;
    if (!parsed || typeof parsed !== "object" || !parsed.plans || typeof parsed.plans !== "object") {
      return { data: starter, storageAvailable: true };
    }
    const plans = {} as Record<Weekday, Exercise[]>;
    for (const day of WEEKDAYS) {
      plans[day] = Array.isArray(parsed.plans[day])
        ? parsed.plans[day].map(normalizeExercise).filter((item): item is Exercise => item !== null && Boolean(item.name && item.bodyPart))
        : starter.plans[day];
    }
    const checks: Record<string, string[]> = {};
    if (parsed.checks && typeof parsed.checks === "object") {
      for (const [key, value] of Object.entries(parsed.checks)) {
        if (Array.isArray(value)) checks[key] = value.filter((id): id is string => typeof id === "string");
      }
    }
    return {
      data: {
        plans,
        checks,
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions.map(normalizeSession).filter((session): session is WorkoutSession => session !== null) : [],
        samplePlan: typeof parsed.samplePlan === "boolean" ? parsed.samplePlan : false,
      },
      storageAvailable: true,
    };
  } catch {
    return { data: starter, storageAvailable: false };
  }
}

export function toggleCheckedExercise(checks: Record<string, string[]>, key: string, exerciseId: string) {
  const current = checks[key] ?? [];
  const next = current.includes(exerciseId)
    ? current.filter(id => id !== exerciseId)
    : [...current, exerciseId];
  return { ...checks, [key]: next };
}

export function createWorkoutSession(date: string, weekday: Weekday, exercises: Exercise[]): WorkoutSession | null {
  if (exercises.length === 0) return null;
  return {
    id: makeSessionKey(date, weekday),
    date,
    weekday,
    bodyParts: [...new Set(exercises.map(item => item.bodyPart))],
    exercises: exercises.map(item => item.name),
  };
}

export function upsertWorkoutSession(sessions: WorkoutSession[], session: WorkoutSession) {
  return [session, ...sessions.filter(item => item.date !== session.date || item.weekday !== session.weekday)];
}
