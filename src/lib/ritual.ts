import { initialCrossword, parseCrossword, type CrosswordState } from "./crossword";
export type Pillar = "brain" | "movement" | "social" | "diet";
export type DayHabits = Record<Pillar, boolean>;
export interface Trial {
  exposure: number;
  correct: boolean;
}
export interface Session {
  id: string;
  date: string;
  completedAt: string;
  trials: Trial[];
  average: number;
  accuracy: number;
  best: number | null;
}
export interface RitualState {
  version: 1;
  crossword: CrosswordState;
  days: Record<string, DayHabits>;
  sessions: Session[];
  medals: string[];
  sound: boolean;
  installDismissed: boolean;
}
export const STORAGE_KEY = "myneuroage.ritual.v1";
export const medalIds = ["spark", "rhythm", "pillars", "eye", "weekend"] as const;
export const emptyHabits = (): DayHabits => ({
  brain: false,
  movement: false,
  social: false,
  diet: false,
});
export const initialState = (): RitualState => ({
  version: 1,
  crossword: initialCrossword(),
  days: {},
  sessions: [],
  medals: [],
  sound: false,
  installDismissed: false,
});
export function dateKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function adaptExposure(exposure: number, correct: boolean): number {
  return correct ? Math.max(80, exposure - 40) : Math.min(700, exposure + 50);
}
export const ROUNDS = 12;
/** First session starts at 450 ms; later ones start near the last level, with a gentle warm-up. */
export function startExposure(state: RitualState): number {
  const last = state.sessions.at(-1)?.trials.at(-1);
  if (!last) return 450;
  return Math.min(700, adaptExposure(last.exposure, last.correct) + 80);
}
export interface PlannedTrial {
  vehicle: number;
  position: number;
}
function shuffle<T>(items: T[], random: () => number): T[] {
  return items
    .map((item) => ({ item, order: random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);
}
/** Balanced rounds: each vehicle six times, every position at least once. */
export function planSession(random: () => number = Math.random): PlannedTrial[] {
  const all = Array.from({ length: 8 }, (_, i) => i);
  const positions = shuffle([...all, ...shuffle(all, random).slice(0, ROUNDS - 8)], random);
  const vehicles = shuffle(
    Array.from({ length: ROUNDS }, (_, i) => i % 2),
    random,
  );
  return positions.map((position, i) => ({ position, vehicle: vehicles[i] ?? 0 }));
}
/** Every completed habit is a leaf; every day with all four habits is a blossom. */
export function treeGrowth(state: RitualState): { leaves: Pillar[]; blossoms: number } {
  const order: Pillar[] = ["brain", "movement", "social", "diet"];
  const days = Object.entries(state.days).sort(([a], [b]) => a.localeCompare(b));
  return {
    leaves: [
      ...days.flatMap(([, day]) => order.filter((p) => day[p])),
      ...state.crossword.completed.map((): Pillar => "brain"),
    ],
    blossoms: days.filter(([, day]) => order.every((p) => day[p])).length,
  };
}
export function summarize(trials: Trial[]): Pick<Session, "average" | "accuracy" | "best"> {
  const correct = trials.filter((t) => t.correct);
  return {
    average: Math.round(trials.reduce((s, t) => s + t.exposure, 0) / Math.max(trials.length, 1)),
    accuracy: Math.round((correct.length / Math.max(trials.length, 1)) * 100),
    best: correct.length ? Math.min(...correct.map((t) => t.exposure)) : null,
  };
}
export function personalBest(state: RitualState): number | null {
  const values = state.sessions.flatMap((s) => (s.best === null ? [] : [s.best]));
  return values.length ? Math.min(...values) : null;
}
export function unlockMedals(state: RitualState): RitualState {
  const medals = new Set(state.medals);
  if (state.sessions.length) medals.add("spark");
  if (Object.values(state.days).some((day) => Object.values(day).every(Boolean)))
    medals.add("pillars");
  if (state.sessions.some((s) => s.best !== null && s.best < 200)) medals.add("eye");
  const dates = new Set(state.sessions.map((s) => s.date));
  for (const key of dates) {
    const day = new Date(`${key}T12:00:00`);
    const prev = new Date(day);
    prev.setDate(day.getDate() - 1);
    const prev2 = new Date(day);
    prev2.setDate(day.getDate() - 2);
    if (dates.has(dateKey(prev)) && dates.has(dateKey(prev2))) medals.add("rhythm");
    if (day.getDay() === 0 && dates.has(dateKey(prev))) medals.add("weekend");
  }
  return { ...state, medals: [...medals] };
}
export function addSession(state: RitualState, session: Session): RitualState {
  if (state.sessions.some((s) => s.id === session.id || s.date === session.date)) return state;
  return unlockMedals({
    ...state,
    sessions: [...state.sessions, session],
    days: {
      ...state.days,
      [session.date]: { ...(state.days[session.date] ?? emptyHabits()), brain: true },
    },
  });
}
export function parseState(raw: string | null): RitualState {
  if (!raw) return initialState();
  try {
    const s: unknown = JSON.parse(raw);
    if (typeof s !== "object" || s === null) return initialState();
    const v = s as Record<string, unknown>;
    if (
      v["version"] !== 1 ||
      typeof v["days"] !== "object" ||
      !v["days"] ||
      !Array.isArray(v["sessions"]) ||
      !Array.isArray(v["medals"])
    )
      return initialState();
    const days: Record<string, DayHabits> = {};
    for (const [date, day] of Object.entries(v["days"])) {
      if (
        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        typeof day === "object" &&
        day &&
        ["brain", "movement", "social", "diet"].every(
          (k) => typeof (day as Record<string, unknown>)[k] === "boolean",
        )
      )
        days[date] = day as DayHabits;
    }
    const sessions = v["sessions"].filter((s: unknown): s is Session => {
      if (typeof s !== "object" || !s) return false;
      const x = s as Record<string, unknown>;
      return (
        typeof x["id"] === "string" &&
        typeof x["date"] === "string" &&
        typeof x["completedAt"] === "string" &&
        typeof x["average"] === "number" &&
        Number.isFinite(x["average"]) &&
        typeof x["accuracy"] === "number" &&
        (x["best"] === null || typeof x["best"] === "number") &&
        Array.isArray(x["trials"]) &&
        x["trials"].every(
          (t: unknown) =>
            typeof t === "object" &&
            t !== null &&
            typeof (t as Trial).exposure === "number" &&
            typeof (t as Trial).correct === "boolean",
        )
      );
    });
    return {
      version: 1,
      crossword: parseCrossword(v["crossword"]),
      days,
      sessions,
      medals: v["medals"].filter(
        (m: unknown): m is string =>
          typeof m === "string" && medalIds.includes(m as (typeof medalIds)[number]),
      ),
      sound: v["sound"] === true,
      installDismissed: v["installDismissed"] === true,
    };
  } catch {
    return initialState();
  }
}
