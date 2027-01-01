export type CrosswordLevel = 1 | 2 | 3;
export interface CrosswordWord {
  answer: string;
  clue: string;
  hint: string;
  row: number;
  col: number;
  direction: "across" | "down";
}
export interface CrosswordPuzzle {
  id: string;
  level: CrosswordLevel;
  title: string;
  words: CrosswordWord[];
}
type Crossing = [number, string, number, string, string];
function puzzle(
  id: string,
  level: CrosswordLevel,
  title: string,
  spine: string,
  clue: string,
  hint: string,
  crossings: Crossing[],
): CrosswordPuzzle {
  const row = Math.max(...crossings.map((c) => c[2]));
  return {
    id,
    level,
    title,
    words: [
      { answer: spine, clue, hint, row, col: 0, direction: "across" },
      ...crossings.map(([col, answer, offset, clue, hint]) => ({
        answer,
        clue,
        hint,
        row: row - offset,
        col,
        direction: "down" as const,
      })),
    ],
  };
}
// A fixed, authored starter collection. No generated or remotely fetched clues.
export const crosswords: CrosswordPuzzle[] = [
  puzzle(
    "lett-1",
    1,
    "En lys dag",
    "SOLEN",
    "Den lyser på himmelen om dagen (bestemt form).",
    "Den gir oss lys og varme.",
    [
      [0, "SOL", 0, "Den kan varme ansiktet på en fin dag.", "En stjerne vi ser om dagen."],
      [2, "BLOMST", 1, "Den har kronblader og kan stå i en vase.", "En rose er en slik."],
      [4, "NESE", 0, "Den bruker du til å lukte med.", "Den sitter midt i ansiktet."],
    ],
  ),
  puzzle(
    "lett-2",
    1,
    "Rundt huset",
    "HAGEN",
    "Der kan du plante og luke (bestemt form).",
    "Et grønt område ved huset.",
    [
      [0, "HUS", 0, "En bygning man kan bo i.", "Har gjerne tak, vegger og vinduer."],
      [2, "FUGL", 2, "Et dyr med fjær og vinger.", "En spurv er en slik."],
      [4, "NATT", 0, "Tiden mellom kveld og morgen.", "Da sover de fleste."],
    ],
  ),
  puzzle(
    "lett-3",
    1,
    "Årstidsglede",
    "SOMMER",
    "Årstiden etter våren.",
    "Da er dagene lange og ofte varme.",
    [
      [0, "SOL", 0, "Den skinner fra en skyfri himmel.", "Gir dagslys."],
      [2, "MAT", 0, "Det du spiser til frokost og middag.", "Gir kroppen næring."],
      [5, "REGN", 0, "Vanndråper som faller fra skyene.", "Da kan paraplyen være god å ha."],
    ],
  ),
  puzzle(
    "middels-1",
    2,
    "Ut på tur",
    "TURSTI",
    "En smal vei for vandrere i naturen.",
    "Et sammensatt ord: en utflukt og en liten vei.",
    [
      [0, "BÅT", 2, "Et fremkomstmiddel på vannet.", "Du kan ro eller seile i den."],
      [2, "REGN", 0, "Nedbør som ikke er snø.", "Kan tromme mot vinduet."],
      [4, "TAK", 0, "Husets beskyttelse mot vær ovenfra.", "Ligger over veggene."],
    ],
  ),
  puzzle(
    "middels-2",
    2,
    "Gode forbindelser",
    "VENNER",
    "Mennesker du liker å være sammen med.",
    "Flertall av en person du har et vennskap med.",
    [
      [0, "ELV", 2, "Vann som strømmer gjennom landskapet.", "Større enn en bekk."],
      [2, "BARN", 3, "Et ungt menneske.", "Ikke voksen ennå."],
      [5, "ROSE", 0, "En blomst som ofte har torner.", "Kan gis som tegn på kjærlighet."],
    ],
  ),
  puzzle(
    "middels-3",
    2,
    "Mellom trærne",
    "SKOGEN",
    "Et område med mange trær (bestemt form).",
    "Der finner du gran og furu.",
    [
      [0, "OST", 1, "Et pålegg laget av melk.", "Kan skjæres med ostehøvel."],
      [2, "SOL", 1, "Vår nærmeste stjerne.", "Lyskilden om dagen."],
      [5, "NESE", 0, "Luktesansens organ.", "Brukes til å kjenne duften av skogen."],
    ],
  ),
  puzzle(
    "utfordrende-1",
    3,
    "I likevekt",
    "BALANSE",
    "Likevekt, både bokstavelig og i overført betydning.",
    "Det du prøver å holde når du står på ett ben.",
    [
      [
        0,
        "BEHOV",
        0,
        "Noe du trenger, ikke bare ønsker.",
        "Mat og søvn dekker grunnleggende slike.",
      ],
      [2, "HVILE", 3, "Et avbrekk fra anstrengelse.", "Å la kroppen få en pause."],
      [4, "MINNE", 2, "Et spor fra noe du har opplevd.", "Kan vekkes av et gammelt fotografi."],
      [
        6,
        "ENERGI",
        0,
        "Evne til å utføre arbeid; også overskudd i hverdagen.",
        "Du kan føle at batteriene dine er fulle av dette.",
      ],
    ],
  ),
  puzzle(
    "utfordrende-2",
    3,
    "Ord mellom oss",
    "SAMTALE",
    "En utveksling der man både lytter og uttrykker seg.",
    "To mennesker kan ha en god slik over en kopp kaffe.",
    [
      [0, "OMSORG", 2, "Omtanke som vises gjennom handling.", "Å ta vare på noen."],
      [2, "MINNE", 0, "En hendelse bevart i hukommelsen.", "En suvenir kan vekke dette."],
      [4, "ANKER", 0, "Det holder et fartøy på plass.", "Senkes ned til sjøbunnen."],
      [
        6,
        "VERDI",
        1,
        "Betydning eller nytte; kan også uttrykkes i penger.",
        "Noe dyrebart har stor slik.",
      ],
    ],
  ),
  puzzle(
    "utfordrende-3",
    3,
    "Et rolig øyeblikk",
    "HARMONI",
    "En tilstand der delene passer godt sammen.",
    "Brukes både om musikk og fredelig samspill.",
    [
      [
        0,
        "HÅP",
        0,
        "Forventningen om at noe godt kan skje.",
        "Noe man kan holde fast ved i en vanskelig tid.",
      ],
      [2, "RO", 0, "Fravær av uro.", "To bokstaver for stillhet og fred."],
      [4, "OMSORG", 0, "Å bry seg om andres vel.", "Kan vises med en hjelpende hånd."],
      [6, "HVILE", 2, "Restitusjon uten aktivitet.", "En rolig pause."],
    ],
  ),
];
export const CROSSWORD_LEVELS = [1, 2, 3] as const;
export function wordCells(word: CrosswordWord): string[] {
  return Array.from(
    word.answer,
    (_, i) =>
      `${word.row + (word.direction === "down" ? i : 0)},${word.col + (word.direction === "across" ? i : 0)}`,
  );
}
export function puzzleCells(p: CrosswordPuzzle): Record<string, string> {
  const cells: Record<string, string> = {};
  for (const w of p.words)
    wordCells(w).forEach((key, i) => {
      cells[key] = w.answer[i] ?? "";
    });
  return cells;
}
export function normalizeAnswer(value: string): string {
  return value.toLocaleUpperCase("nb-NO").replace(/[^A-ZÆØÅ]/g, "");
}
export interface CrosswordState {
  level: CrosswordLevel;
  activeId: string;
  answers: Record<string, Record<string, string>>;
  completed: string[];
}
export function initialCrossword(): CrosswordState {
  return { level: 1, activeId: "lett-1", answers: {}, completed: [] };
}
export function isSolved(p: CrosswordPuzzle, answers: Record<string, string>): boolean {
  return Object.entries(puzzleCells(p)).every(([key, letter]) => answers[key] === letter);
}
export function setCrosswordLetters(
  state: CrosswordState,
  p: CrosswordPuzzle,
  letters: Record<string, string>,
): CrosswordState {
  const valid = puzzleCells(p);
  const answers = { ...(state.answers[p.id] ?? {}) };
  for (const [key, value] of Object.entries(letters))
    if (key in valid) answers[key] = normalizeAnswer(value).slice(-1);
  return {
    ...state,
    answers: { ...state.answers, [p.id]: answers },
    completed:
      isSolved(p, answers) && !state.completed.includes(p.id)
        ? [...state.completed, p.id]
        : state.completed,
  };
}
export function completedAtLevel(state: CrosswordState, level: CrosswordLevel): number {
  return crosswords.filter((p) => p.level === level && state.completed.includes(p.id)).length;
}
export function suggestedLevel(state: CrosswordState): CrosswordLevel | null {
  return state.level < 3 && completedAtLevel(state, state.level) >= 3
    ? ((state.level + 1) as CrosswordLevel)
    : null;
}
export function parseCrossword(raw: unknown): CrosswordState {
  const fallback = initialCrossword();
  if (!raw || typeof raw !== "object") return fallback;
  const v = raw as Record<string, unknown>;
  const level = CROSSWORD_LEVELS.find((l) => l === v["level"]) ?? 1;
  const active =
    crosswords.find((p) => p.id === v["activeId"] && p.level === level) ??
    crosswords.find((p) => p.level === level)!;
  const answers: CrosswordState["answers"] = {};
  const stored = v["answers"];
  if (stored && typeof stored === "object")
    for (const p of crosswords) {
      const entry = (stored as Record<string, unknown>)[p.id];
      if (!entry || typeof entry !== "object") continue;
      answers[p.id] = {};
      for (const key of Object.keys(puzzleCells(p))) {
        const value = (entry as Record<string, unknown>)[key];
        if (typeof value === "string" && (value === "" || /^[A-ZÆØÅ]$/.test(value)))
          answers[p.id]![key] = value;
      }
    }
  return {
    level,
    activeId: active.id,
    answers,
    completed: crosswords
      .filter(
        (p) =>
          Array.isArray(v["completed"]) &&
          v["completed"].includes(p.id) &&
          isSolved(p, answers[p.id] ?? {}),
      )
      .map((p) => p.id),
  };
}
