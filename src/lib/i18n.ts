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
  en: { today: "/", progress: "/progress", membership: "/membership" },
  no: { today: "/no", progress: "/no/progress", membership: "/no/membership" },
  pl: { today: "/pl", progress: "/pl/progress", membership: "/pl/membership" },
} as const;
export type View = "today" | "progress" | "membership";
export function pageHead(lang: Language, view: View) {
  const t = locales[lang];
  const title = `${t[view]} · MyNeuroAge`;
  const description = t.tagline;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
