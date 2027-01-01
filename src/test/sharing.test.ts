import { describe, expect, it } from "vitest";
import { emailShareLink, shareLinks, sharePayload } from "@/lib/sharing";
import { locales, routes, pageHead, type Language } from "@/lib/i18n";
import { publicImageUrl, SITE_URL } from "@/lib/share-images";

describe("Public invitations", () => {
  for (const lang of ["en", "no", "pl"] as Language[]) {
    it(`shares only the published localized page and generic invitation in ${lang}`, () => {
      expect(sharePayload(lang, "crossword")).toEqual({
        title: "MyNeuroAge",
        text: locales[lang].share.text,
        url: `${SITE_URL}${routes[lang].crossword}`,
      });
      const links = shareLinks(lang, "today");
      const whatsapp = new URL(links.find((l) => l.brand === "whatsapp")!.href);
      expect(whatsapp.searchParams.get("text")).toBe(
        `${locales[lang].share.text}\n${SITE_URL}${routes[lang].today}`,
      );
      for (const brand of ["facebook", "linkedin", "telegram", "x"]) {
        const link = new URL(links.find((l) => l.brand === brand)!.href);
        expect(link.searchParams.get(brand === "facebook" ? "u" : "url")).toBe(
          `${SITE_URL}${routes[lang].today}`,
        );
      }
      expect(new URL(emailShareLink(lang, "today")).searchParams.get("body")).toBe(
        `${locales[lang].share.text}\n\n${SITE_URL}${routes[lang].today}`,
      );
      expect(locales[lang].share.short.length + 1 + 23).toBeLessThanOrEqual(280);
    });
    it(`sets one localized absolute share image and canonical for ${lang}`, () => {
      const head = pageHead(lang, "crossword");
      expect(head.meta.find((m) => "property" in m && m.property === "og:image")?.content).toBe(
        publicImageUrl(lang),
      );
      expect(head.meta.find((m) => "property" in m && m.property === "og:url")?.content).toBe(
        `${SITE_URL}${routes[lang].crossword}`,
      );
      expect(head.links.filter((l) => l.rel === "canonical")).toEqual([
        { rel: "canonical", href: `${SITE_URL}${routes[lang].crossword}` },
      ]);
    });
  }
});
