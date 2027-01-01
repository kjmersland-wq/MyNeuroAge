import { describe, it, expect } from "vitest";
import {
  crosswords,
  puzzlesForLanguage,
  wordCells,
  puzzleCells,
  initialCrossword,
  parseCrossword,
  setCrosswordLetters,
  suggestedLevel,
  normalizeAnswer,
} from "@/lib/crossword";
import { initialState, parseState, treeGrowth } from "@/lib/ritual";
describe("Localized crosswords", () => {
  it("has three authored puzzles and three word mixes at each level, with matching crossings and no adjacent accidental words", () => {
    for (const level of [1, 2, 3])
      for (const lang of ["no", "en", "pl"] as const)
        expect(puzzlesForLanguage(lang).filter((p) => p.level === level)).toHaveLength(6);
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
  it("starts every language with an authored puzzle and keeps puzzle ids unique", () => {
    for (const lang of ["no", "en", "pl"] as const)
      for (const level of [1, 2, 3])
        expect(puzzlesForLanguage(lang).find((p) => p.level === level)?.id).not.toMatch(/^mix-/);
    expect(new Set(crosswords.map((p) => p.id)).size).toBe(crosswords.length);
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
    for (const p of puzzlesForLanguage("no").filter((p) => p.level === 1)) {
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
  it("preserves Polish letters and restores them after saving", () => {
    expect(normalizeAnswer("ąćęłńóśźż")).toBe("ĄĆĘŁŃÓŚŹŻ");
    expect(normalizeAnswer("o\u0301")).toBe("Ó");
    const p = puzzlesForLanguage("pl").find((p) => p.id === "pl-8")!;
    const s = setCrosswordLetters(initialCrossword(), p, puzzleCells(p));
    expect(parseCrossword(s).completed).toContain(p.id);
    expect(parseCrossword(s).answers[p.id]).toEqual(puzzleCells(p));
  });
  it("keeps progress and suggestions separate across languages", () => {
    let s = initialCrossword();
    for (const p of puzzlesForLanguage("en").filter((p) => p.level === 1))
      s = setCrosswordLetters(s, p, puzzleCells(p));
    expect(suggestedLevel(s, "en")).toBe(2);
    expect(suggestedLevel(s, "pl")).toBeNull();
    expect(suggestedLevel(s, "no")).toBeNull();
    s.views = { en: { level: 2, activeId: "en-4" }, pl: { level: 1, activeId: "pl-1" } };
    expect(parseCrossword(s).views).toEqual(s.views);
  });
  it("restores legacy Norwegian crossword progress without language preferences", () => {
    const s = setCrosswordLetters(initialCrossword(), crosswords[0]!, puzzleCells(crosswords[0]!));
    const { views, ...legacy } = s;
    expect(parseCrossword(legacy).completed).toEqual(s.completed);
    expect(parseCrossword(legacy).answers).toEqual(s.answers);
  });
  it("grows a leaf without changing visual training, habits, or blossoms", () => {
    const s = initialState();
    s.crossword = setCrosswordLetters(s.crossword, crosswords[0]!, puzzleCells(crosswords[0]!));
    expect(treeGrowth(s)).toEqual({ leaves: ["brain"], blossoms: 0 });
    expect(s.sessions).toEqual([]);
    expect(s.days).toEqual({});
  });
});
