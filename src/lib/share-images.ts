import type { Language } from "./i18n";
import enwide from "@/assets/myneuroage-en-wide.jpg.asset.json";
import ensquare from "@/assets/myneuroage-en-square.jpg.asset.json";
import enstory from "@/assets/myneuroage-en-story.jpg.asset.json";
import nowide from "@/assets/myneuroage-no-wide.jpg.asset.json";
import nosquare from "@/assets/myneuroage-no-square.jpg.asset.json";
import nostory from "@/assets/myneuroage-no-story.jpg.asset.json";
import plwide from "@/assets/myneuroage-pl-wide.jpg.asset.json";
import plsquare from "@/assets/myneuroage-pl-square.jpg.asset.json";
import plstory from "@/assets/myneuroage-pl-story.jpg.asset.json";
export const SITE_URL = "https://myneuroage.lovable.app";
export const shareImages = {
  en: { wide: enwide.url, square: ensquare.url, story: enstory.url },
  no: { wide: nowide.url, square: nosquare.url, story: nostory.url },
  pl: { wide: plwide.url, square: plsquare.url, story: plstory.url },
} as const;
export const imageFormats = {
  wide: { width: 1200, height: 630 },
  square: { width: 1080, height: 1080 },
  story: { width: 1080, height: 1920 },
} as const;
export type ShareFormat = keyof typeof imageFormats;
export function publicImageUrl(lang: Language) {
  return `${SITE_URL}${shareImages[lang].wide}`;
}
