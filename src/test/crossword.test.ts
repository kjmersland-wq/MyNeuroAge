import { describe, it, expect } from "vitest";
import {
  crosswords,
  wordCells,
  puzzleCells,
  initialCrossword,
  parseCrossword,
  setCrosswordLetters,
  suggestedLevel,
  normalizeAnswer,
} from "@/lib/crossword";
import { initialState, parseState, treeGrowth } from "@/lib/ritual";
describe("Norwegian crosswords", () => {
  it("has three authored puzzles at each level, with matching crossings and no adjacent accidental words", () => {
    for (const level of [1, 2, 3])
      expect(crosswords.filter((p) => p.level === level)).toHaveLength(3);
    for (const p of crosswords) {
      const cells: Record<string, string> = {};
      for (const word of p.words)
        wordCells(word).forEach((key, i) => {
          if (cells[key]) expect(cells[key]).toBe(word.answer[i]);
          cells[key] = word.answer[i]!;
        });
      for (const key of Object.keys(cells)) {
        const [r = 0, c = 0] = key.split(",").map(Number);
        for (const neighbor of [`${r + 1},${c}`, `${r},${c + 1}`])
          if (cells[neighbor])
            expect(
              p.words.some((w) => wordCells(w).includes(key) && wordCells(w).includes(neighbor)),
            ).toBe(true);
      }
    }
  });
  it("starts easy and never forces a higher level", () => {
    expect(initialCrossword().level).toBe(1);
    expect(suggestedLevel(initialCrossword())).toBeNull();
  });
  it("preserves Norwegian letters and rejects other characters", () =>
    expect(normalizeAnswer("båt Æøå!12")).toBe("BÅTÆØÅ"));
  it("only counts a correctly solved puzzle once, including repeated letter help", () => {
    const p = crosswords[0]!;
    let s = setCrosswordLetters(initialCrossword(), p, { "1,0": "X" });
    expect(s.completed).toEqual([]);
    s = setCrosswordLetters(s, p, puzzleCells(p));
    expect(s.completed).toEqual([p.id]);
    expect(setCrosswordLetters(s, p, puzzleCells(p)).completed).toEqual([p.id]);
  });
  it("offers a higher level only after three distinct completions and keeps easy selected", () => {
    let s = initialCrossword();
    for (const p of crosswords.filter((p) => p.level === 1)) {
      if (s.completed.length < 2) expect(suggestedLevel(s)).toBeNull();
      s = setCrosswordLetters(s, p, puzzleCells(p));
    }
    expect(suggestedLevel(s)).toBe(2);
    expect(s.level).toBe(1);
    expect(suggestedLevel({ ...s, level: 3 })).toBeNull();
  });
  it("restores partial progress and recovers malformed stored data", () => {
    const p = crosswords[0]!;
    const s = setCrosswordLetters(initialCrossword(), p, { "1,0": "S" });
    expect(parseCrossword(s)).toEqual(s);
    expect(parseCrossword(null)).toEqual(initialCrossword());
    expect(
      parseCrossword({
        level: 99,
        activeId: "unknown",
        answers: { [p.id]: { "1,0": "XX", "999,999": "S" } },
        completed: [p.id],
      }).completed,
    ).toEqual([]);
    expect(parseState(JSON.stringify({ ...initialState(), crossword: s })).crossword).toEqual(s);
  });
  it("grows a leaf without changing visual training, habits, or blossoms", () => {
    const s = initialState();
    s.crossword = setCrosswordLetters(s.crossword, crosswords[0]!, puzzleCells(crosswords[0]!));
    expect(treeGrowth(s)).toEqual({ leaves: ["brain"], blossoms: 0 });
    expect(s.sessions).toEqual([]);
    expect(s.days).toEqual({});
  });
});
