import { afterEach, describe, expect, it, vi } from "vitest";
import { contactSchema } from "@/lib/contact";
import { deliverContactMessage } from "@/lib/contact.server";
import { viewFromPath } from "@/lib/i18n";
import { legal } from "@/lib/legal";
const message = {
  name: "Anna",
  email: "anna@example.com",
  message: "Hei, dette er en test.",
  extra: "",
};
const respond = (status: number) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response("{}", { status })),
  );
function connect() {
  vi.stubEnv("LOVABLE_API_KEY", "test");
  vi.stubEnv("BREVO_API_KEY", "test");
}
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});
describe("Contact form", () => {
  it("sends from support to Kjell only, with replies going to the visitor", async () => {
    connect();
    respond(201);
    expect(await deliverContactMessage(message)).toEqual({ ok: true });
    const body = JSON.parse(String(vi.mocked(fetch).mock.calls[0]?.[1]?.body));
    expect(body.sender.email).toBe("support@myneuroage.com");
    expect(body.to.map((r: { email: string }) => r.email)).toEqual(["kjmersland@gmail.com"]);
    expect(body.replyTo.email).toBe(message.email);
    expect(body.textContent).toContain(message.message);
  });
  it("never reports success when the email was not accepted", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.stubEnv("BREVO_API_KEY", "");
    respond(201);
    expect(await deliverContactMessage(message)).toEqual({ ok: false });
    connect();
    respond(400);
    expect(await deliverContactMessage(message)).toEqual({ ok: false });
  });
  it("does not send automated messages that fill the hidden field", async () => {
    connect();
    respond(201);
    expect(await deliverContactMessage({ ...message, extra: "spam" })).toEqual({ ok: false });
    expect(fetch).not.toHaveBeenCalled();
  });
  it("rejects incomplete messages", () => {
    expect(contactSchema.safeParse({ ...message, email: "anna" }).success).toBe(false);
    expect(contactSchema.safeParse({ ...message, name: " " }).success).toBe(false);
    expect(contactSchema.safeParse({ ...message, message: "Hei" }).success).toBe(false);
  });
});
describe("Legal pages", () => {
  it("names the operator and covers the same topics in every language", () => {
    for (const page of ["privacyPolicy", "terms"] as const)
      for (const lang of ["en", "no", "pl"] as const) {
        expect(legal[lang][page].sections).toHaveLength(legal.en[page].sections.length);
        expect(legal[lang][page].sections[0]?.paragraphs[0]).toContain("Kjell Mersland");
      }
  });
  it("keeps the visitor on the same page when the language changes", () => {
    expect(viewFromPath("/no/privacy")).toBe("privacyPolicy");
    expect(viewFromPath("/pl/contact/")).toBe("contact");
    expect(viewFromPath("/no")).toBe("today");
    expect(viewFromPath("/")).toBe("today");
  });
});
