import type { ContactMessage } from "./contact";
import { SUPPORT_EMAIL } from "./legal";
const SEND_URL = "https://connector-gateway.lovable.dev/brevo/smtp/email";
const RECIPIENT = "kjmersland@gmail.com";
/** Emails one message to the operator. Nothing is stored; the recipient is never caller-supplied. */
export async function deliverContactMessage(message: ContactMessage): Promise<{ ok: boolean }> {
  if (message.extra) return { ok: false };
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const brevoKey = process.env["BREVO_API_KEY"];
  if (!lovableKey || !brevoKey) {
    console.error("Contact form: the Brevo connection is missing.");
    return { ok: false };
  }
  try {
    const response = await fetch(SEND_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${lovableKey}`,
        "X-Connection-Api-Key": brevoKey,
      },
      body: JSON.stringify({
        sender: { name: "MyNeuroAge", email: SUPPORT_EMAIL },
        to: [{ email: RECIPIENT, name: "Kjell Mersland" }],
        replyTo: { email: message.email, name: message.name },
        subject: "Ny melding fra kontaktskjemaet på MyNeuroAge",
        textContent: `Navn: ${message.name}\nE-post: ${message.email}\n\n${message.message}`,
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (response.ok) return { ok: true };
    console.error(`Contact form: Brevo answered ${response.status}: ${await response.text()}`);
  } catch (error) {
    console.error("Contact form: Brevo could not be reached.", error);
  }
  return { ok: false };
}
