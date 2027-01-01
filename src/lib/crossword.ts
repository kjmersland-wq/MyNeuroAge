import type { Language } from "./i18n";
import wordMixes from "@/data/word-mixes.json";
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
  language: Language;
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
    language: id.startsWith("en-") ? "en" : id.startsWith("pl-") ? "pl" : "no",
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
// Authored puzzles come first. The word mixes reuse these words in layouts built by python/.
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
crosswords.push(
  puzzle(
    "en-1",
    1,
    "A bright day",
    "SUNNY",
    "Full of sunshine.",
    "A clear day often feels this way.",
    [
      [0, "SUN", 0, "The star that lights our days.", "It rises in the morning."],
      [2, "NEST", 0, "A bird's home for its eggs.", "Often built from twigs."],
      [4, "YARN", 0, "Thread used for knitting.", "You can wind it into a ball."],
    ],
  ),
  puzzle(
    "en-2",
    1,
    "Around the house",
    "GARDEN",
    "A place to grow flowers and vegetables.",
    "You might weed it or plant seeds there.",
    [
      [0, "GATE", 0, "An opening in a fence that you can close.", "A garden entrance."],
      [2, "RAIN", 0, "Water falling from clouds.", "An umbrella keeps it off you."],
      [4, "EGG", 0, "A hen lays this.", "It has a shell and a yolk."],
    ],
  ),
  puzzle(
    "en-3",
    1,
    "Seasonal pleasures",
    "SUMMER",
    "The season after spring.",
    "Often the warmest time of year.",
    [
      [0, "SUN", 0, "It shines in a clear daytime sky.", "Our nearest star."],
      [2, "MAP", 0, "A drawing that helps you find your way.", "It shows roads and places."],
      [5, "RAIN", 0, "Drops of water from the sky.", "It waters the garden naturally."],
    ],
  ),
  puzzle(
    "en-4",
    2,
    "Among the trees",
    "FOREST",
    "A large area covered in trees.",
    "Woodland on a larger scale.",
    [
      [0, "LEAF", 3, "A flat green part of a plant.", "Many turn golden in autumn."],
      [
        2,
        "RIVER",
        0,
        "A natural stream larger than a brook.",
        "It flows towards a lake or the sea.",
      ],
      [4, "SEED", 0, "A plant's small beginning.", "You can sow one in soil."],
    ],
  ),
  puzzle(
    "en-5",
    2,
    "Good company",
    "FRIEND",
    "Someone you share affection and trust with.",
    "A person whose company you enjoy.",
    [
      [0, "ROOF", 3, "The upper covering of a building.", "It protects a home from rain."],
      [2, "BIRD", 1, "A feathered animal.", "A robin is one."],
      [4, "NEST", 0, "A place where birds raise their young.", "A small home among branches."],
    ],
  ),
  puzzle(
    "en-6",
    2,
    "A softer pace",
    "GENTLE",
    "Kind and careful rather than rough.",
    "A light touch can be described this way.",
    [
      [0, "SONG", 3, "Words and music meant to be sung.", "A melody with lyrics."],
      [2, "RAIN", 3, "Liquid precipitation.", "It may patter against the window."],
      [4, "LEAF", 0, "A plant part that catches sunlight.", "A tree has many of these."],
    ],
  ),
  puzzle(
    "en-7",
    3,
    "In equilibrium",
    "BALANCE",
    "A state in which opposing forces are equal.",
    "You need it to stand on one leg.",
    [
      [0, "BRIDGE", 0, "A structure spanning an obstacle.", "It may carry you over a river."],
      [2, "CALM", 2, "Free from agitation or disturbance.", "The sea can be this on a still day."],
      [4, "ANCHOR", 1, "A device that keeps a vessel in place.", "It is lowered to the seabed."],
      [6, "ENERGY", 0, "The capacity to do work.", "Also a word for everyday vitality."],
    ],
  ),
  puzzle(
    "en-8",
    3,
    "In tune",
    "HARMONY",
    "Agreement between parts that fit well together.",
    "It describes both music and peaceful cooperation.",
    [
      [
        0,
        "HOPE",
        0,
        "An expectation that something good may happen.",
        "Something to hold on to in difficult times.",
      ],
      [2, "RIVER", 0, "A watercourse with a current.", "It flows through the landscape."],
      [4, "HOME", 1, "A place where you feel you belong.", "More than simply a house."],
      [6, "YEAR", 0, "A period of twelve months.", "One full cycle of the seasons."],
    ],
  ),
  puzzle(
    "en-9",
    3,
    "Thoughtful connections",
    "RESPECT",
    "Consideration for another person's worth or wishes.",
    "It is shown by listening and treating others well.",
    [
      [
        0,
        "CARE",
        2,
        "Attention given to someone's wellbeing.",
        "It can be expressed through a helpful act.",
      ],
      [2, "REST", 2, "A pause from exertion.", "Time to recover your strength."],
      [
        4,
        "MEMORY",
        1,
        "The faculty of retaining past experiences.",
        "An old photograph may bring one back.",
      ],
      [6, "TRUST", 0, "Confidence in someone's reliability.", "It grows when promises are kept."],
    ],
  ),
  puzzle(
    "pl-1",
    1,
    "Wśród kwiatów",
    "KWIAT",
    "Roślina z płatkami, którą można włożyć do wazonu.",
    "Róża jest jednym z nich.",
    [
      [0, "KOT", 0, "Domowe zwierzę, które miauczy.", "Lubi mruczeć."],
      [2, "IGŁA", 0, "Cienki przedmiot do szycia.", "Przewleka się przez nią nitkę."],
      [4, "TATA", 0, "Tak dziecko mówi do ojca.", "Drugi rodzic obok mamy."],
    ],
  ),
  puzzle(
    "pl-2",
    1,
    "Blisko siebie",
    "DOM",
    "Budynek, w którym można mieszkać.",
    "Ma ściany, dach i okna.",
    [
      [0, "DACH", 0, "Osłania budynek od góry.", "Chroni przed deszczem."],
      [2, "MAMA", 0, "Tak dziecko mówi do matki.", "Drugi rodzic obok taty."],
    ],
  ),
  puzzle(
    "pl-3",
    1,
    "Nowa pora roku",
    "WIOSNA",
    "Pora roku po zimie.",
    "Wtedy przyroda budzi się do życia.",
    [
      [0, "WODA", 0, "Pijemy ją, gdy chce nam się pić.", "Płynie też w rzekach."],
      [2, "OKO", 0, "Narząd, którym widzimy.", "Mamy dwoje."],
      [4, "NOC", 0, "Czas między wieczorem a porankiem.", "Zwykle wtedy śpimy."],
    ],
  ),
  puzzle(
    "pl-4",
    2,
    "Za domem",
    "OGRÓD",
    "Miejsce uprawy kwiatów i warzyw.",
    "Można w nim sadzić i pielić.",
    [
      [
        0,
        "OKNO",
        0,
        "Otwór ze szkłem, przez który wpada światło.",
        "Można przez nie wyglądać na zewnątrz.",
      ],
      [2, "RZEKA", 0, "Naturalny ciek większy od strumienia.", "Płynie do jeziora lub morza."],
      [4, "DACH", 0, "Górne pokrycie budynku.", "Zatrzymuje deszcz nad głową."],
    ],
  ),
  puzzle(
    "pl-5",
    2,
    "Na świeżym powietrzu",
    "SPACER",
    "Przechadzka dla przyjemności lub odpoczynku.",
    "Można wybrać się na niego do parku.",
    [
      [0, "LAS", 2, "Rozległy teren porośnięty drzewami.", "Rosną w nim sosny i świerki."],
      [2, "PTAK", 2, "Zwierzę z piórami i skrzydłami.", "Wróbel jest jednym z nich."],
      [4, "CHLEB", 3, "Podstawowy wypiek na kanapki.", "Kroi się go na kromki."],
    ],
  ),
  puzzle(
    "pl-6",
    2,
    "Chwila bez hałasu",
    "CISZA",
    "Brak słyszalnych dźwięków.",
    "Przeciwieństwo hałasu.",
    [
      [0, "NOC", 2, "Ciemna część doby.", "Następuje po wieczorze."],
      [2, "SEN", 0, "Stan odpoczynku, w którym zwykle śnimy.", "Potrzebujemy go każdej nocy."],
      [
        4,
        "MAPA",
        1,
        "Przedstawienie terenu pomagające w orientacji.",
        "Pokazuje drogi i miejscowości.",
      ],
    ],
  ),
  puzzle(
    "pl-7",
    3,
    "Małe szczęście",
    "RADOŚĆ",
    "Uczucie zadowolenia i szczęścia.",
    "Może je wywołać spotkanie z bliską osobą.",
    [
      [
        0,
        "SERCE",
        2,
        "Symbol uczuć, a zarazem narząd pompujący krew.",
        "Mówi się, że można mieć je na dłoni.",
      ],
      [
        2,
        "DOM",
        0,
        "Miejsce zamieszkania, ale też poczucie przynależności.",
        "Nie zawsze oznacza tylko budynek.",
      ],
      [4, "ŚWIAT", 0, "Ogół tego, co nas otacza.", "Można go poznawać podczas podróży."],
    ],
  ),
  puzzle(
    "pl-8",
    3,
    "Ślady wspomnień",
    "PAMIĘĆ",
    "Zdolność przechowywania i przywoływania doświadczeń.",
    "To dzięki niej wracamy do dawnych chwil.",
    [
      [
        0,
        "OPIEKA",
        1,
        "Dbanie o czyjeś potrzeby i bezpieczeństwo.",
        "Można otoczyć nią bliską osobę.",
      ],
      [2, "MYŚL", 0, "Treść pojawiająca się w umyśle.", "Może być początkiem pomysłu."],
      [4, "WIĘŹ", 2, "Relacja łącząca ludzi.", "Może zacieśniać się dzięki rozmowom."],
    ],
  ),
  puzzle(
    "pl-9",
    3,
    "Wewnętrzna równowaga",
    "SPOKÓJ",
    "Stan wolny od niepokoju i napięcia.",
    "Można go odnaleźć w cichym miejscu.",
    [
      [0, "SENS", 0, "Znaczenie lub cel czegoś.", "Szukamy go w tym, co robimy."],
      [
        2,
        "DOM",
        1,
        "Miejsce, do którego wracamy po podróży.",
        "Może oznaczać także bliskich ludzi.",
      ],
      [4, "GÓRA", 1, "Wzniesienie wyższe od wzgórza.", "Na jej szczyt prowadzi szlak."],
    ],
  ),
);
crosswords.push(...(wordMixes as CrosswordPuzzle[]));
export function puzzlesForLanguage(language: Language): CrosswordPuzzle[] {
  return crosswords.filter((p) => p.language === language);
}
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
  return value
    .normalize("NFC")
    .toLocaleUpperCase()
    .replace(/[^A-ZÆØÅĄĆĘŁŃÓŚŹŻ]/g, "");
}
export interface CrosswordState {
  level: CrosswordLevel;
  activeId: string;
  answers: Record<string, Record<string, string>>;
  completed: string[];
  views: Partial<Record<Language, { level: CrosswordLevel; activeId: string }>>;
}
export function initialCrossword(): CrosswordState {
  return { level: 1, activeId: "lett-1", answers: {}, completed: [], views: {} };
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
export function completedAtLevel(
  state: CrosswordState,
  level: CrosswordLevel,
  language: Language = "no",
): number {
  return puzzlesForLanguage(language).filter(
    (p) => p.level === level && state.completed.includes(p.id),
  ).length;
}
export function suggestedLevel(
  state: CrosswordState,
  language: Language = "no",
): CrosswordLevel | null {
  return state.level < 3 && completedAtLevel(state, state.level, language) >= 3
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
        if (typeof value === "string" && (value === "" || /^[A-ZÆØÅĄĆĘŁŃÓŚŹŻ]$/.test(value)))
          answers[p.id]![key] = value;
      }
    }
  const views: CrosswordState["views"] = {};
  const storedViews = v["views"];
  if (storedViews && typeof storedViews === "object")
    for (const language of ["no", "en", "pl"] as const) {
      const view = (storedViews as Record<string, unknown>)[language];
      if (!view || typeof view !== "object") continue;
      const x = view as Record<string, unknown>;
      const p = crosswords.find(
        (p) => p.language === language && p.id === x["activeId"] && p.level === x["level"],
      );
      if (p) views[language] = { level: p.level, activeId: p.id };
    }
  return {
    views,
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
