import { useRef, useState, type KeyboardEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Lightbulb, Leaf, PencilLine } from "lucide-react";
import { useCopy, useRitual } from "./ritual-provider";
import { routes } from "@/lib/i18n";
import { GoldenDrift } from "./life-tree";
import {
  CROSSWORD_LEVELS,
  puzzlesForLanguage,
  puzzleCells,
  wordCells,
  normalizeAnswer,
  setCrosswordLetters,
  suggestedLevel,
  type CrosswordLevel,
  type CrosswordWord,
} from "@/lib/crossword";
export function CrosswordView() {
  const { lang } = useCopy();
  return <LocalizedCrossword key={lang} />;
}
function LocalizedCrossword() {
  const { t, lang } = useCopy();
  const crosswords = puzzlesForLanguage(lang);
  const c = t.cw;
  const { state, ready, update, chime } = useRitual();
  const preference =
    state.crossword.views[lang] ??
    ((lang === "no" && state.crossword.activeId.startsWith("lett-")) ||
    (lang === "no" && state.crossword.activeId.startsWith("middels-")) ||
    (lang === "no" && state.crossword.activeId.startsWith("utfordrende-"))
      ? { level: state.crossword.level, activeId: state.crossword.activeId }
      : { level: 1 as const, activeId: crosswords[0]!.id });
  const saved = { ...state.crossword, ...preference };
  const p = crosswords.find((p) => p.id === saved.activeId) ?? crosswords[0]!;
  const [selection, setSelection] = useState(0);
  const [draft, setDraft] = useState("");
  const [hint, setHint] = useState(false);
  const [checked, setChecked] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [focusedCell, setFocusedCell] = useState<string | null>(null);
  const clueFocus = useRef(false);
  const refs = useRef<Record<string, HTMLInputElement | null>>({});
  const word = p.words[selection] ?? p.words[0]!;
  const selected = wordCells(word);
  const answers = saved.answers[p.id] ?? {};
  const cells = puzzleCells(p);
  const keys = Object.keys(cells);
  const rows = Math.max(...keys.map((k) => Number(k.split(",")[0]))) + 1;
  const cols = Math.max(...keys.map((k) => Number(k.split(",")[1]))) + 1;
  const starts = [...new Set(p.words.map((w) => `${w.row},${w.col}`))].sort((a, b) => {
    const [ar, ac] = a.split(",").map(Number);
    const [br, bc] = b.split(",").map(Number);
    return (ar ?? 0) - (br ?? 0) || (ac ?? 0) - (bc ?? 0);
  });
  const number = (w: CrosswordWord) => starts.indexOf(`${w.row},${w.col}`) + 1;
  const solved = saved.completed.includes(p.id);
  const filled = keys.filter((k) => answers[k]).length;
  const wrong = keys.filter((k) => answers[k] && answers[k] !== cells[k]);
  const suggestion = suggestedLevel(saved, lang);
  const next = crosswords.find(
    (x) => x.level === saved.level && !saved.completed.includes(x.id) && x.id !== p.id,
  );
  function choosePuzzle(id: string, level: CrosswordLevel) {
    update((s) => ({
      ...s,
      crossword: {
        ...s.crossword,
        activeId: id,
        level,
        views: {
          ...(s.crossword.views.no || !/^(lett|middels|utfordrende)-/.test(s.crossword.activeId)
            ? {}
            : { no: { level: s.crossword.level, activeId: s.crossword.activeId } }),
          ...s.crossword.views,
          [lang]: { activeId: id, level },
        },
      },
    }));
    setFocusedCell(null);
    setSelection(0);
    setDraft("");
    setHint(false);
    setChecked(false);
    setCelebrate(false);
  }
  function chooseLevel(level: CrosswordLevel) {
    const first =
      crosswords.find((p) => p.level === level && !saved.completed.includes(p.id)) ??
      crosswords.find((p) => p.level === level)!;
    choosePuzzle(first.id, level);
  }
  function enter(letters: Record<string, string>) {
    if (solved || !ready) return;
    const result = setCrosswordLetters(saved, p, letters);
    if (result.completed.includes(p.id)) {
      setCelebrate(true);
      chime();
    }
    update((s) => ({ ...s, crossword: setCrosswordLetters(s.crossword, p, letters) }));
    setChecked(false);
  }
  function selectWord(i: number) {
    setSelection(i);
    setHint(false);
    setDraft("");
    const w = p.words[i];
    if (w && !solved) {
      const positions = wordCells(w);
      const first = positions.find((k) => !answers[k]) ?? positions[0];
      if (first) {
        clueFocus.current = true;
        refs.current[first]?.focus();
        clueFocus.current = false;
      }
    }
  }
  function move(key: string, e: KeyboardEvent<HTMLInputElement>) {
    const [row = 0, col = 0] = key.split(",").map(Number);
    const delta: Record<string, [number, number]> = {
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
    };
    const d = delta[e.key];
    if (d) {
      e.preventDefault();
      let r = row + d[0],
        c = col + d[1];
      while (r >= 0 && r < rows && c >= 0 && c < cols) {
        const k = `${r},${c}`;
        if (cells[k]) {
          refs.current[k]?.focus();
          break;
        }
        r += d[0];
        c += d[1];
      }
    }
    if (e.key === "Backspace" && !answers[key]) {
      e.preventDefault();
      const prev = selected[selected.indexOf(key) - 1];
      if (prev) refs.current[prev]?.focus();
    }
  }
  return (
    <div className="crossword-page">
      <Link to={routes[lang].today} className="text-link crossword-back">
        <ArrowLeft size={18} />
        {c.back}
      </Link>
      <section className="crossword-heading">
        <div className="eyebrow">{c.eyebrow}</div>
        <h1>{c.title}</h1>
        <p>{c.description}</p>
        <span className="crossword-total">
          <Leaf size={18} />
          {c.progress.replace(
            "{count}",
            String(crosswords.filter((p) => saved.completed.includes(p.id)).length),
          )}
        </span>
      </section>
      <div className="crossword-levels" role="group" aria-label={c.chooseLevel}>
        {CROSSWORD_LEVELS.map((level) => (
          <button
            key={level}
            className={level === saved.level ? "selected" : ""}
            aria-pressed={level === saved.level}
            disabled={!ready}
            onClick={() => chooseLevel(level)}
          >
            <span>{"·".repeat(level)}</span>
            {c.levels[level - 1]}
          </button>
        ))}
      </div>
      <div className="crossword-puzzles" role="group" aria-label={c.choosePuzzle}>
        {crosswords
          .filter((x) => x.level === saved.level)
          .map((x, i) => (
            <button
              key={x.id}
              aria-pressed={p.id === x.id}
              disabled={!ready}
              onClick={() => choosePuzzle(x.id, x.level)}
              className={p.id === x.id ? "selected" : ""}
            >
              {saved.completed.includes(x.id) && <Check size={17} />} {i + 1}. {x.title}
              {saved.completed.includes(x.id) && <span className="sr-only"> {c.solved}</span>}
            </button>
          ))}
      </div>
      {suggestion && (
        <section className="crossword-offer">
          <p>{c.offer}</p>
          <button className="primary-button" onClick={() => chooseLevel(suggestion)}>
            {c.tryNext}
            <ArrowRight size={18} />
          </button>
        </section>
      )}
      <section className="crossword-workspace" aria-label={p.title}>
        <div className="crossword-board-panel">
          <div className="card-heading">
            <h2>{p.title}</h2>
            <span>{c.levels[p.level - 1]}</span>
          </div>
          <p className="crossword-instructions">{c.instructions}</p>
          <div className="crossword-active-clue" aria-live="polite">
            <strong>
              {number(word)}. {word.direction === "across" ? c.across : c.down}
            </strong>
            <span>
              {word.clue}{" "}
              <small>({c.wordLength.replace("{count}", String(word.answer.length))})</small>
            </span>
          </div>
          <div
            className="crossword-grid"
            role="group"
            aria-label={c.grid}
            style={{ gridTemplateColumns: `repeat(${cols},minmax(0,1fr))`, maxWidth: cols * 54 }}
          >
            {Array.from({ length: rows * cols }, (_, i) => {
              const r = Math.floor(i / cols),
                col = i % cols,
                key = `${r},${col}`;
              if (!cells[key])
                return <span className="crossword-block" key={key} aria-hidden="true" />;
              const start = starts.indexOf(key) + 1;
              return (
                <div
                  key={key}
                  className={`crossword-cell ${selected.includes(key) ? "in-word" : ""} ${checked && wrong.includes(key) ? "incorrect" : ""} ${solved ? "solved" : ""}`}
                >
                  {start > 0 && <span aria-hidden="true">{start}</span>}
                  <input
                    ref={(el) => {
                      refs.current[key] = el;
                    }}
                    aria-label={c.cell
                      .replace("{row}", String(r + 1))
                      .replace("{col}", String(col + 1))}
                    aria-invalid={checked && wrong.includes(key)}
                    value={answers[key] ?? ""}
                    disabled={!ready || solved}
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    inputMode="text"
                    onFocus={() => {
                      setFocusedCell(key);
                      if (clueFocus.current) return;
                      if (!selected.includes(key)) {
                        const index = p.words.findIndex((w) => wordCells(w).includes(key));
                        setSelection(index);
                        setHint(false);
                        setDraft("");
                      }
                    }}
                    onKeyDown={(e) => move(key, e)}
                    onChange={(e) => {
                      const letter = normalizeAnswer(e.target.value).slice(-1);
                      enter({ [key]: letter });
                      if (letter) {
                        const next = selected[selected.indexOf(key) + 1];
                        if (next) refs.current[next]?.focus();
                      }
                    }}
                  />
                </div>
              );
            })}
          </div>
          <p className="crossword-filled">
            {c.filled.replace("{count}", String(filled)).replace("{total}", String(keys.length))}
          </p>
          {!solved && (
            <form
              className="crossword-word-form"
              onSubmit={(e) => {
                e.preventDefault();
                const value = normalizeAnswer(draft);
                enter(Object.fromEntries(selected.map((k, i) => [k, value[i] ?? ""])));
                setDraft("");
              }}
            >
              <label htmlFor="crossword-word">{c.wordInput}</label>
              <div>
                <input
                  id="crossword-word"
                  value={draft}
                  onFocus={() => setFocusedCell(null)}
                  onChange={(e) => setDraft(normalizeAnswer(e.target.value))}
                  maxLength={word.answer.length}
                  autoCapitalize="characters"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={c.wordLength.replace("{count}", String(word.answer.length))}
                  disabled={!ready}
                />
                <button
                  className="primary-button"
                  disabled={!ready || normalizeAnswer(draft).length !== word.answer.length}
                  type="submit"
                >
                  {c.insert}
                </button>
              </div>
            </form>
          )}
          {!solved && (
            <div className="crossword-tools" role="group" aria-label={c.specialLetters}>
              {(lang === "pl" ? "ĄĆĘŁŃÓŚŹŻ" : lang === "no" ? "ÆØÅ" : "")
                .split("")
                .map((letter) => (
                  <button
                    key={letter}
                    disabled={!ready}
                    aria-label={letter}
                    onClick={() => {
                      if (focusedCell && selected.includes(focusedCell)) {
                        enter({ [focusedCell]: letter });
                        const next = selected[selected.indexOf(focusedCell) + 1];
                        if (next) refs.current[next]?.focus();
                      } else
                        setDraft((value) =>
                          normalizeAnswer(value + letter).slice(0, word.answer.length),
                        );
                    }}
                  >
                    {letter}
                  </button>
                ))}
            </div>
          )}
          {!solved && (
            <div className="crossword-tools">
              <button disabled={!ready} onClick={() => setHint(!hint)} aria-expanded={hint}>
                <Lightbulb size={19} />
                {c.hint}
              </button>
              <button
                disabled={!ready || selected.every((k) => answers[k] === cells[k])}
                onClick={() => {
                  const key = selected.find((k) => answers[k] !== cells[k]);
                  if (key) enter({ [key]: cells[key] ?? "" });
                }}
              >
                <PencilLine size={19} />
                {c.letter}
              </button>
              <button disabled={!ready} onClick={() => setChecked(true)}>
                <Check size={19} />
                {c.check}
              </button>
            </div>
          )}
          {hint && (
            <p className="crossword-hint" role="status">
              {word.hint}
            </p>
          )}
          {checked && !solved && (
            <p className="crossword-hint" role="status">
              {filled === 0
                ? c.empty
                : wrong.length
                  ? c.wrong.replace("{count}", String(wrong.length))
                  : c.correct}
            </p>
          )}
          {solved && (
            <section className="crossword-success" role="status">
              <Leaf size={30} />
              <h3>{c.complete}</h3>
              <p>{c.completeDescription}</p>
              {next ? (
                <button
                  className="primary-button"
                  onClick={() => choosePuzzle(next.id, next.level)}
                >
                  {c.next}
                  <ArrowRight size={18} />
                </button>
              ) : (
                <p>{c.allLevel}</p>
              )}
              <p>{c.stay}</p>
            </section>
          )}
        </div>
        <aside className="crossword-clues">
          {(["across", "down"] as const).map((direction) => (
            <section key={direction}>
              <h3>{direction === "across" ? c.across : c.down}</h3>
              {p.words
                .map((w, i) => ({ w, i }))
                .sort((a, b) => number(a.w) - number(b.w))
                .map(
                  ({ w, i }) =>
                    w.direction === direction && (
                      <button
                        key={i}
                        aria-pressed={selection === i}
                        onClick={() => selectWord(i)}
                        className={selection === i ? "selected" : ""}
                      >
                        <strong>{number(w)}.</strong>
                        <span>
                          {w.clue}
                          <small>{c.wordLength.replace("{count}", String(w.answer.length))}</small>
                        </span>
                      </button>
                    ),
                )}
            </section>
          ))}
          <p className="crossword-save">
            <Leaf size={18} />
            {c.saved}
          </p>
        </aside>
      </section>
      <p className="crossword-wellness">{c.wellness}</p>
      {celebrate && <GoldenDrift />}
    </div>
  );
}
