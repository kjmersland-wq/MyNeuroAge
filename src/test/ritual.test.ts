import { describe, it, expect } from "vitest";
import {
  adaptExposure,
  addSession,
  initialState,
  emptyHabits,
  parseState,
  summarize,
  unlockMedals,
  type Session,
} from "@/lib/ritual";
import en from "@/locales/en.json";
import no from "@/locales/no.json";
import pl from "@/locales/pl.json";
function session(date = "2027-01-01", best: number | null = 210): Session {
  return {
    id: date,
    date,
    completedAt: `${date}T12:00:00Z`,
    trials: [{ exposure: 450, correct: true }],
    average: 450,
    accuracy: 100,
    best,
  };
}
describe("Adaptive visual ritual", () => {
  it("starts a correct staircase step at 450 and reduces by 40 ms", () =>
    expect(adaptExposure(450, true)).toBe(410));
  it("does not go below 80 ms on a correct answer", () => expect(adaptExposure(90, true)).toBe(80));
  it("slows down by 50 ms on a missed answer", () => expect(adaptExposure(450, false)).toBe(500));
  it("does not go above 700 ms on a missed answer", () =>
    expect(adaptExposure(680, false)).toBe(700));
  it("computes average exposure, dual-answer accuracy and fastest correct trial", () =>
    expect(
      summarize([
        { exposure: 450, correct: true },
        { exposure: 410, correct: false },
        { exposure: 460, correct: true },
      ]),
    ).toEqual({ average: 440, accuracy: 67, best: 450 }));
  it("does not claim a personal best when no answer was correct", () =>
    expect(summarize([{ exposure: 450, correct: false }]).best).toBeNull());
  it("marks the brain pillar complete and unlocks First Spark when a session completes", () => {
    const s = addSession(initialState(), session());
    expect(s.days["2027-01-01"]?.brain).toBe(true);
    expect(s.medals).toContain("spark");
  });
  it("keeps one free session per local day, even on repeated completion", () => {
    const s = addSession(initialState(), session());
    expect(addSession(s, { ...session(), id: "another" }).sessions).toHaveLength(1);
  });
  it("unlocks Four Pillars only when all four are complete", () => {
    const s = initialState();
    s.days["2027-01-01"] = { ...emptyHabits(), movement: true, social: true, diet: true };
    expect(unlockMedals(s).medals).not.toContain("pillars");
    s.days["2027-01-01"]!.brain = true;
    expect(unlockMedals(s).medals).toContain("pillars");
  });
  it("unlocks Sharp Eye only for correct exposure strictly below 200 ms", () => {
    expect(addSession(initialState(), session("2027-01-01", 200)).medals).not.toContain("eye");
    expect(addSession(initialState(), session("2027-01-01", 190)).medals).toContain("eye");
  });
  it("unlocks Steady Rhythm for 3 consecutive training days", () => {
    const s = initialState();
    s.sessions = [session("2027-01-01"), session("2027-01-02")];
    expect(unlockMedals(s).medals).not.toContain("rhythm");
    s.sessions.push(session("2027-01-03"));
    expect(unlockMedals(s).medals).toContain("rhythm");
  });
  it("unlocks Weekend Ritual for Saturday and Sunday together", () => {
    const s = initialState();
    s.sessions = [session("2027-01-02"), session("2027-01-03")];
    expect(unlockMedals(s).medals).toContain("weekend");
  });
  it("recovers safely from invalid local data and restores valid data", () => {
    expect(parseState("not json")).toEqual(initialState());
    expect(parseState('{"version":1,"days":null,"sessions":[],"medals":[]}')).toEqual(
      initialState(),
    );
    const s = addSession(initialState(), session());
    expect(parseState(JSON.stringify(s))).toEqual(s);
  });
  it("has matching translation keys for every language", () => {
    expect(Object.keys(no).sort()).toEqual(Object.keys(en).sort());
    expect(Object.keys(pl).sort()).toEqual(Object.keys(en).sort());
  });
});
