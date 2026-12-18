import { AnimatePresence, motion } from "framer-motion";
import {
  Activity, ArrowDownRight, ArrowUpRight, CalendarDays, Check, CheckCircle2,
  ChevronRight, Circle, Clock3, Dumbbell, Flame, History, LayoutDashboard,
  ListChecks, Plus, Sparkles, Trash2, Zap,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import {
  BODY_PART_SUGGESTIONS, formatLongDate, loadWorkoutData, makeSessionKey,
  toLocalISODate, todayWeekday, WEEKDAYS, type Exercise, type Weekday,
  type WorkoutData, type WorkoutSession,
} from "@/lib/workoutData";
import { createWorkoutSession, toggleCheckedExercise, upsertWorkoutSession } from "@/lib/workoutData";

type Screen = "workout" | "plan" | "history";
const NAV_ITEMS: { id: Screen; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "workout", label: "Workout", icon: Dumbbell },
  { id: "plan", label: "My plan", icon: CalendarDays },
  { id: "history", label: "History", icon: History },
];

function getWeekRange() {
  const now = new Date();
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const offset = (monday.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - offset);
  return { start: toLocalISODate(monday), end: toLocalISODate(now) };
}

function niceToday() {
  return new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }).format(new Date());
}

function shortDay(day: Weekday) {
  return day.slice(0, 3);
}

function titleCase(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function Logo() {
  return (
    <div className="brand-lockup" aria-label="Repnix">
      <img className="brand-symbol-image" src="/Repnix_logo.png" alt="" />
      <span className="brand-name">Rep<span>nix</span></span>
    </div>
  );
}

function DaySelector({
  selected, onSelect, activeDays, className = "",
}: { selected: Weekday; onSelect: (day: Weekday) => void; activeDays: Set<Weekday>; className?: string }) {
  return (
    <div className={`day-selector ${className}`} role="tablist" aria-label="Choose a workout day">
      {WEEKDAYS.map((day, index) => (
        <button
          className={`day-tab ${selected === day ? "is-selected" : ""} ${activeDays.has(day) ? "has-session" : ""}`}
          key={day} onClick={() => onSelect(day)} role="tab" aria-selected={selected === day}
          aria-label={`${day}${activeDays.has(day) ? ", workout saved this week" : ""}`}
        >
          <span className="day-tab-top">{shortDay(day)}</span>
          <span className="day-tab-index">0{index + 1}</span>
          {activeDays.has(day) && <i className="day-dot" />}
        </button>
      ))}
    </div>
  );
}

function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}

function Home() {
  const [view, setView] = useState<Screen>("workout");
  const [selectedDay, setSelectedDay] = useState<Weekday>(todayWeekday);
  const [initialLoad] = useState(() => loadWorkoutData());
  const [data, setData] = useState<WorkoutData>(initialLoad.data);
  const [storageAvailable, setStorageAvailable] = useState(initialLoad.storageAvailable);
  const [historyFilter, setHistoryFilter] = useState<"all" | "week">("all");
  const [exerciseName, setExerciseName] = useState("");
  const [bodyPart, setBodyPart] = useState("");

  useEffect(() => {
    try {
      window.localStorage.setItem("repday.workout-data.v1", JSON.stringify(data));
      setStorageAvailable(true);
    } catch {
      setStorageAvailable(false);
    }
  }, [data]);

  const today = toLocalISODate(new Date());
  const selectedPlan = data.plans[selectedDay];
  const selectedKey = makeSessionKey(today, selectedDay);
  const checked = data.checks[selectedKey] ?? [];
  const completed = selectedPlan.filter(exercise => checked.includes(exercise.id));
  const progress = selectedPlan.length ? Math.round((completed.length / selectedPlan.length) * 100) : 0;
  const bodyParts = [...new Set(selectedPlan.map(exercise => exercise.bodyPart).filter(Boolean))];
  const savedToday = data.sessions.some(session => session.date === today && session.weekday === selectedDay);
  const weekRange = getWeekRange();
  const weekSessions = data.sessions.filter(session => session.date >= weekRange.start && session.date <= weekRange.end);
  const weekDays = new Set(weekSessions.map(session => session.weekday));
  const allSavedDays = useMemo(() => new Set(data.sessions.map(session => session.weekday)), [data.sessions]);
  const sortedSessions = [...data.sessions].sort((a, b) => b.date.localeCompare(a.date) || WEEKDAYS.indexOf(b.weekday) - WEEKDAYS.indexOf(a.weekday));
  const visibleSessions = historyFilter === "week"
    ? sortedSessions.filter(session => session.date >= weekRange.start && session.date <= weekRange.end)
    : sortedSessions;
  const completedExerciseCount = weekSessions.reduce((total, session) => total + session.exercises.length, 0);
  const averagePerSession = weekSessions.length ? Math.round(completedExerciseCount / weekSessions.length) : 0;

  function updateData(updater: (current: WorkoutData) => WorkoutData) {
    setData(current => updater(current));
  }

  function toggleExercise(id: string) {
    updateData(current => ({ ...current, checks: toggleCheckedExercise(current.checks, selectedKey, id) }));
  }

  function saveWorkout() {
    if (completed.length === 0) return;
    const session = createWorkoutSession(today, selectedDay, completed);
    if (!session) return;
    updateData(current => ({ ...current, sessions: upsertWorkoutSession(current.sessions, session) }));
    toast.success(savedToday ? "Workout updated" : "Workout saved", {
      description: `${selectedDay} · ${formatLongDate(today)} · ${completed.length} ${completed.length === 1 ? "exercise" : "exercises"}`,
    });
  }

  function addExercise(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = exerciseName.trim();
    const category = bodyPart.trim();
    if (!name || !category) {
      toast.error("Add an exercise and its body-part category first.");
      return;
    }
    const item: Exercise = {
      id: globalThis.crypto?.randomUUID?.() ?? `ex-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      bodyPart: titleCase(category),
    };
    updateData(current => ({ ...current, plans: { ...current.plans, [selectedDay]: [...current.plans[selectedDay], item] }, samplePlan: false }));
    setExerciseName("");
    setBodyPart("");
    toast.success(`${name} added to ${selectedDay}`);
  }

  function removeExercise(id: string) {
    updateData(current => ({
      ...current,
      plans: { ...current.plans, [selectedDay]: current.plans[selectedDay].filter(item => item.id !== id) },
      checks: { ...current.checks, [selectedKey]: (current.checks[selectedKey] ?? []).filter(item => item !== id) },
      samplePlan: false,
    }));
  }

  function removeSession(session: WorkoutSession) {
    if (!window.confirm(`Remove the ${session.weekday} workout saved on ${formatLongDate(session.date)}?`)) return;
    updateData(current => ({ ...current, sessions: current.sessions.filter(item => item.id !== session.id) }));
    toast.success("Workout removed from history");
  }

  const pageTitle = view === "workout" ? "Your daily session" : view === "plan" ? "Build your week" : "The work adds up";
  const pageKicker = view === "workout" ? "TRAINING FLOOR" : view === "plan" ? "YOUR ROUTINE" : "YOUR PROGRESS";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Logo />
        <div className="side-label">YOUR SPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            return (
              <button key={item.id} className={`nav-link ${view === item.id ? "active" : ""}`} onClick={() => setView(item.id)}>
                <Icon size={18} strokeWidth={1.8} />
                <span>{item.label}</span>
                {view === item.id && <span className="nav-active-mark" />}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="week-card">
            <div className="week-card-heading"><span className="live-dot" /> THIS WEEK</div>
            <div className="week-card-count"><strong>{weekSessions.length}</strong><span>/ 6 sessions</span></div>
            <div className="week-dots" aria-label={`${weekSessions.length} saved workouts this week`}>
              {WEEKDAYS.map(day => <span key={day} className={weekDays.has(day) ? "filled" : ""} title={day} />)}
            </div>
            <p>{weekSessions.length ? "Keep your rhythm going." : "Every streak starts somewhere."}</p>
          </div>
          <div className="local-note"><span className={`storage-indicator ${storageAvailable ? "" : "warning"}`} /><span>{storageAvailable ? "Saved on this device" : "Storage unavailable"}</span></div>
          <div className="sidebar-footnote">REP / DAY <span>·</span> SHOW UP FOR YOU</div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>REP / DAY</span><ChevronRight size={13} /><span className="breadcrumb-current">{view === "workout" ? "SESSION" : view === "plan" ? "PLANNER" : "HISTORY"}</span></div>
          <div className="topbar-right"><span className="topbar-date"><CalendarDays size={15} />{niceToday()}</span><span className="topbar-avatar">R</span></div>
        </header>

        <div className="page-wrap">
          <div className="page-heading">
            <div><div className="eyebrow"><span className="eyebrow-line" />{pageKicker}</div><h1>{pageTitle}<span className="title-period">.</span></h1></div>
            <div className="heading-stamp"><span className="stamp-icon"><Zap size={15} fill="currentColor" /></span><span>CONSISTENCY<br /><b>OVER INTENSITY</b></span></div>
          </div>

          {!storageAvailable && <div className="storage-warning" role="status">Browser storage is unavailable. Your changes will stay here only until this tab closes.</div>}

          <AnimatePresence mode="wait">
            {view === "workout" && (
              <motion.div key="workout" className="view-content" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
                <section className="session-hero">
                  <div className="hero-grid-texture" />
                  <div className="hero-content">
                    <div className="hero-topline"><span className="hero-pill"><span className="live-dot" />{savedToday ? "SESSION SAVED" : "READY WHEN YOU ARE"}</span><span className="hero-date">{niceToday()}</span></div>
                    <div className="hero-title-line"><span className="hero-day-number">{String(WEEKDAYS.indexOf(selectedDay) + 1).padStart(2, "0")}</span><div><div className="hero-overline">{selectedDay.toUpperCase()} · DAY {WEEKDAYS.indexOf(selectedDay) + 1}</div><h2>Make it <em>count.</em></h2></div></div>
                    <p className="hero-subtitle">A little stronger than yesterday. One exercise at a time.</p>
                  </div>
                  <div className="hero-side"><div className="hero-dumbbell"><Dumbbell size={72} strokeWidth={1.05} /></div><div className="hero-side-label">YOUR<br />NEXT REP<br /><b>STARTS NOW</b></div><ArrowDownRight className="hero-arrow" size={22} /></div>
                  <div className="hero-index">RD — 0{WEEKDAYS.indexOf(selectedDay) + 1}</div>
                </section>

                <DaySelector selected={selectedDay} onSelect={setSelectedDay} activeDays={weekDays} className="workout-day-selector" />

                <div className="workout-layout">
                  <section className="panel exercise-panel">
                    <div className="panel-header"><div><div className="panel-kicker"><ListChecks size={14} /> TODAY'S CHECKLIST</div><h2>{selectedDay}<span>’s workout</span></h2></div><div className="exercise-count"><strong>{String(completed.length).padStart(2, "0")}</strong><span> / {String(selectedPlan.length).padStart(2, "0")}</span></div></div>
                    <div className="checklist-progress"><div className="checklist-progress-fill" style={{ width: `${progress}%` }} /></div>
                    {bodyParts.length > 0 && <div className="muscle-line"><span>TARGETING</span><div className="muscle-pills">{bodyParts.map(part => <span className="muscle-pill" key={part}>{part}</span>)}</div></div>}
                    {selectedPlan.length > 0 ? (
                      <div className="exercise-list">
                        {selectedPlan.map((exercise, index) => {
                          const isChecked = checked.includes(exercise.id);
                          return (
                            <motion.button key={exercise.id} className={`exercise-row ${isChecked ? "is-checked" : ""}`} onClick={() => toggleExercise(exercise.id)} whileTap={{ scale: 0.99 }} layout aria-pressed={isChecked}>
                              <span className={`exercise-check ${isChecked ? "checked" : ""}`}>{isChecked ? <Check size={16} strokeWidth={3} /> : <Circle size={20} strokeWidth={1.35} />}</span>
                              <span className="exercise-info"><span className="exercise-name">{exercise.name}</span><span className="exercise-muscle">{exercise.bodyPart}</span></span>
                              <span className="exercise-seq">{String(index + 1).padStart(2, "0")}</span>
                              <ChevronRight className="exercise-chevron" size={16} />
                            </motion.button>
                          );
                        })}
                      </div>
                    ) : (
                      <EmptyState icon={<Dumbbell size={22} />} title="Nothing on the plan yet" text={`Add your first ${selectedDay} exercise and body-part category.`} action={<button className="text-link" onClick={() => setView("plan")}>Open your plan <ChevronRight size={14} /></button>} />
                    )}
                    <div className="checklist-footer"><div className="footnote-check"><CheckCircle2 size={15} />{progress === 100 && selectedPlan.length ? "All exercises complete. Nice work." : "Tap each exercise as you finish it."}</div><button className="save-button" onClick={saveWorkout} disabled={completed.length === 0}>
                      {savedToday ? <CheckCircle2 size={17} /> : <Check size={17} />}<span>{savedToday ? "Update saved workout" : "Save workout"}</span><ArrowUpRight size={15} className="save-arrow" />
                    </button></div>
                  </section>

                  <aside className="workout-aside">
                    <section className="panel progress-panel"><div className="panel-kicker"><Activity size={14} /> SESSION PROGRESS</div><div className="progress-ring-row"><div className="progress-ring" style={{ background: `conic-gradient(var(--acid) ${progress}%, rgba(255,255,255,.08) ${progress}% 100%)` }}><div className="progress-ring-inner"><strong>{progress}<small>%</small></strong><span>DONE</span></div></div><div className="progress-summary"><strong>{completed.length === 0 ? "Start strong." : progress === 100 ? "Session complete." : "You're in it."}</strong><span>{completed.length} of {selectedPlan.length} exercises checked off</span></div></div><div className="progress-note"><span className="note-star"><Sparkles size={15} /></span><span>Showing up is the hard part.<br /><b>You're already here.</b></span></div></section>

                    <section className="panel body-panel"><div className="panel-kicker"><Flame size={14} /> MUSCLES IN PLAY</div><h3>Today’s focus</h3><p className="body-panel-copy">{bodyParts.length ? `${bodyParts.length} ${bodyParts.length === 1 ? "area" : "areas"} in your ${selectedDay.toLowerCase()} split.` : "Your training focus will show here."}</p><div className="body-chip-list">{bodyParts.length ? bodyParts.map((part, index) => <span className="body-chip" key={part}><i>{String(index + 1).padStart(2, "0")}</i>{part}</span>) : <span className="muted-inline">No body parts added</span>}</div><button className="panel-text-button" onClick={() => setView("plan")}>Edit this day <ChevronRight size={15} /></button></section>

                    <section className="weekly-mini panel"><div className="weekly-mini-head"><div className="panel-kicker"><Clock3 size={13} /> WEEK AT A GLANCE</div><span>{weekSessions.length}/6</span></div><div className="mini-bars">{WEEKDAYS.map((day, index) => {
                      const count = weekSessions.filter(session => session.weekday === day).length;
                      return <button key={day} className={`mini-bar-col ${selectedDay === day ? "current" : ""}`} onClick={() => setSelectedDay(day)} aria-label={`${day}: ${count} saved workouts`}><span className="mini-bar-track"><i style={{ height: count ? `${Math.min(100, 38 + count * 38)}%` : "12%" }} /></span><span>{shortDay(day)[0]}</span>{index === 2 && <i className="bar-spacer" />}</button>;
                    })}</div><div className="mini-bars-caption"><span>MON</span><span>SAT</span></div></section>
                  </aside>
                </div>
                <div className="below-note"><span className="below-note-mark">*</span><span>TRAIN AT YOUR PACE</span><i /><span>THE BEST ROUTINE IS THE ONE YOU COME BACK TO</span></div>
              </motion.div>
            )}

            {view === "plan" && (
              <motion.div key="plan" className="view-content" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
                <section className="plan-intro"><div><span className="hero-pill"><CalendarDays size={13} /> MONDAY — SATURDAY</span><h2>Build a week<br />that <em>works for you.</em></h2><p>Pick a day. Add your movements. We’ll keep the body-part focus in sync.</p></div><div className="plan-intro-mark"><span>06</span><small>TRAINING<br />DAYS</small></div></section>
                <DaySelector selected={selectedDay} onSelect={setSelectedDay} activeDays={allSavedDays} className="plan-day-selector" />
                <div className="plan-layout">
                  <section className="panel plan-list-panel"><div className="panel-header"><div><div className="panel-kicker"><Dumbbell size={14} /> {selectedDay.toUpperCase()} PLAN</div><h2>{selectedDay}<span> split</span></h2></div><span className="routine-tag">{data.samplePlan ? "STARTER ROUTINE" : "YOUR ROUTINE"}</span></div>
                    <div className="plan-body-tags"><span>BODY-PART FOCUS</span>{bodyParts.length ? bodyParts.map(part => <span className="muscle-pill" key={part}>{part}</span>) : <span className="muted-inline">Add an exercise to set your focus</span>}</div>
                    {selectedPlan.length ? <div className="plan-exercise-list">{selectedPlan.map((item, index) => <motion.div className="plan-exercise-row" key={item.id} layout><span className="plan-row-number">{String(index + 1).padStart(2, "0")}</span><span className="plan-row-name">{item.name}</span><span className="plan-row-tag">{item.bodyPart}</span><button className="icon-button delete-exercise" onClick={() => removeExercise(item.id)} aria-label={`Remove ${item.name}`} title="Remove exercise"><Trash2 size={15} /></button></motion.div>)}</div> : <EmptyState icon={<ListChecks size={21} />} title="A clean slate" text="Add an exercise on the right to start building this day." />}
                    <div className="rest-day-note"><span className="rest-day-icon"><Activity size={15} /></span><span>Sunday is your open day.<br /><b>Rest, recover, or do your thing.</b></span></div>
                  </section>
                  <section className="panel add-panel"><div className="panel-kicker"><Plus size={14} /> ADD TO {selectedDay.toUpperCase()}</div><h3>Make it yours.</h3><p>Every movement belongs to a muscle group.</p><form onSubmit={addExercise} className="add-exercise-form"><label className="field-label" htmlFor="exercise-name">EXERCISE NAME</label><input id="exercise-name" value={exerciseName} onChange={event => setExerciseName(event.target.value)} placeholder="e.g. Dumbbell chest press" maxLength={70} /><label className="field-label" htmlFor="body-part">BODY-PART CATEGORY</label><input id="body-part" list="body-part-suggestions" value={bodyPart} onChange={event => setBodyPart(event.target.value)} placeholder="e.g. Chest, Quads, Core" maxLength={36} /><datalist id="body-part-suggestions">{BODY_PART_SUGGESTIONS.map(part => <option key={part} value={part} />)}</datalist><div className="suggested-categories">{BODY_PART_SUGGESTIONS.slice(0, 7).map(part => <button type="button" key={part} onClick={() => setBodyPart(part)}>{part}</button>)}</div><button className="add-exercise-button" type="submit"><Plus size={17} /> Add exercise <ArrowUpRight size={15} /></button></form><div className="add-panel-tip"><Sparkles size={14} /><span>Your day’s focus updates automatically from these categories.</span></div></section>
                </div>
              </motion.div>
            )}

            {view === "history" && (
              <motion.div key="history" className="view-content" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
                <section className="history-hero"><div className="hero-grid-texture" /><div className="history-hero-copy"><span className="hero-pill"><History size={13} /> YOUR TRAINING LOG</span><h2>Proof you<br />kept <em>showing up.</em></h2><p>Every session counts. Look how far you’ve come.</p></div><div className="history-stat"><span>SESSIONS<br />LOGGED</span><strong>{String(data.sessions.length).padStart(2, "0")}</strong><i>{data.sessions.length === 1 ? "TRAINING DAY" : "TRAINING DAYS"}</i></div></section>
                <div className="history-stats-row"><div className="stat-tile"><span className="stat-icon yellow"><Flame size={16} /></span><div><strong>{weekSessions.length}</strong><span>sessions this week</span></div><ArrowUpRight size={15} className="stat-trend" /></div><div className="stat-tile"><span className="stat-icon"><ListChecks size={16} /></span><div><strong>{completedExerciseCount}</strong><span>exercises this week</span></div><ArrowUpRight size={15} className="stat-trend" /></div><div className="stat-tile"><span className="stat-icon"><Activity size={16} /></span><div><strong>{averagePerSession}</strong><span>avg. exercises / session</span></div><ArrowDownRight size={15} className="stat-trend" /></div></div>
                <div className="history-section-heading"><div><div className="panel-kicker"><Clock3 size={14} /> THE LOGBOOK</div><h2>Past sessions</h2></div><div className="filter-switch" role="group" aria-label="Filter workout history"><button className={historyFilter === "all" ? "selected" : ""} onClick={() => setHistoryFilter("all")}>All time</button><button className={historyFilter === "week" ? "selected" : ""} onClick={() => setHistoryFilter("week")}>This week</button></div></div>
                {visibleSessions.length ? <div className="history-list">{visibleSessions.map((session, index) => <motion.article className="history-card" key={session.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * 0.045, 0.22) }}><div className="history-card-marker"><Check size={17} /></div><div className="history-card-main"><div className="history-card-top"><div><span className="history-day">{session.weekday}</span><span className="history-date">{formatLongDate(session.date)}</span></div><button className="icon-button history-delete" onClick={() => removeSession(session)} aria-label={`Remove ${session.weekday} session from ${formatLongDate(session.date)}`} title="Remove from history"><Trash2 size={15} /></button></div><div className="history-part-tags">{session.bodyParts.map(part => <span key={part}>{part}</span>)}</div><div className="history-exercises">{session.exercises.map((exercise, exerciseIndex) => <span key={`${exercise}-${exerciseIndex}`}><CheckCircle2 size={13} />{exercise}</span>)}</div></div><div className="history-card-total"><strong>{String(session.exercises.length).padStart(2, "0")}</strong><span>DONE</span></div></motion.article>)}</div> : <section className="panel history-empty"><EmptyState icon={<History size={22} />} title={historyFilter === "week" ? "No sessions this week — yet." : "Your story starts with a workout."} text={historyFilter === "week" ? "Save a session to see it here." : "Check off your exercises, then save a session. It’ll be waiting here when you need the reminder."} action={<button className="text-link" onClick={() => setView("workout")}>Go to today’s workout <ChevronRight size={14} /></button>} /></section>}
                <div className="history-footer-note"><span className="live-dot" /> Saved locally on this device <span className="history-footer-divider">·</span> Keep stacking days.</div>
              </motion.div>
            )}
          </AnimatePresence>
          <footer className="page-footer"><span>REP / DAY <b>©</b></span><span>MADE FOR THE DAYS YOU SHOW UP.</span><span>01 — 06</span></footer>
        </div>
      </main>

      <nav className="mobile-nav" aria-label="Mobile navigation">{NAV_ITEMS.map(item => { const Icon = item.icon; return <button key={item.id} className={view === item.id ? "active" : ""} onClick={() => setView(item.id)}><Icon size={19} strokeWidth={1.8} /><span>{item.label}</span></button>; })}</nav>
    </div>
  );
}

export default Home;
