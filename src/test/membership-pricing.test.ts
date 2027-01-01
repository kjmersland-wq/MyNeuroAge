import { describe, expect, it } from "vitest";
import { locales } from "@/lib/i18n";

describe("Euro-only membership pricing", () => {
  for (const [language, copy] of Object.entries(locales)) {
    it(`shows euro prices and two free months in ${language}`, () => {
      expect(copy.monthlyPrice).toMatch(/^€2[.,]90$/);
      expect(copy.annualPrice).toBe("€29");
      const monthly = Number(copy.monthlyPrice.slice(1).replace(",", "."));
      const annual = Number(copy.annualPrice.slice(1));
      expect(annual).toBe(monthly * 10);
      expect(12 - annual / monthly).toBe(2);
    });
  }
});
