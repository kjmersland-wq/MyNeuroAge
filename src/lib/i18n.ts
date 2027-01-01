import en from "@/locales/en.json";
import no from "@/locales/no.json";
import pl from "@/locales/pl.json";
export type Language = "en" | "no" | "pl";
export const locales = { en, no, pl };
export function languageFromPath(path: string): Language {
  return path === "/no" || path.startsWith("/no/")
    ? "no"
    : path === "/pl" || path.startsWith("/pl/")
      ? "pl"
      : "en";
}
export const dateLocales = { en: "en-GB", no: "nb-NO", pl: "pl-PL" };
export const routes = {
  en: {
    today: "/",
    progress: "/progress",
    membership: "/membership",
    method: "/method",
    crossword: "/crossword",
    movement: "/movement",
    social: "/social",
    diet: "/diet",
  },
  no: {
    today: "/no",
    progress: "/no/progress",
    membership: "/no/membership",
    method: "/no/method",
    crossword: "/no/crossword",
    movement: "/no/movement",
    social: "/no/social",
    diet: "/no/diet",
  },
  pl: {
    today: "/pl",
    progress: "/pl/progress",
    membership: "/pl/membership",
    method: "/pl/method",
    crossword: "/pl/crossword",
    movement: "/pl/movement",
    social: "/pl/social",
    diet: "/pl/diet",
  },
} as const;
export type Guide = "movement" | "social" | "diet";
export type View = "today" | "progress" | "membership" | "method" | "crossword" | Guide;
export function pageHead(lang: Language, view: View) {
  const t = locales[lang];
  const title = `${t[view]} · MyNeuroAge`;
  const description =
    view === "movement" || view === "social" || view === "diet"
      ? t.pillarGuides[view].intro
      : view === "method"
        ? t.methodDescription
        : view === "crossword"
          ? t.crosswordDescription
          : t.tagline;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    // One manifest per language, so the installed app opens in the chosen language.
    links: [
      {
        rel: "manifest",
        href: lang === "en" ? "/manifest.webmanifest" : `/manifest-${lang}.webmanifest`,
      },
    ],
  };
}
