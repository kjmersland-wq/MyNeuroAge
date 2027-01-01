import { useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Leaf, Mail, Send } from "lucide-react";
import { contactSchema } from "@/lib/contact";
import { sendContactMessage } from "@/lib/contact.functions";
import { SUPPORT_EMAIL } from "@/lib/legal";
import { routes } from "@/lib/i18n";
import { useCopy, useRitual } from "./ritual-provider";
type Field = "name" | "email" | "message";
const fields: Field[] = ["name", "email", "message"];
const empty = { name: "", email: "", message: "", extra: "" };
export function ContactView() {
  const { t, lang } = useCopy();
  const { ready } = useRitual();
  const c = t.contactPage;
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Partial<Record<Field, boolean>>>({});
  const form = useRef<HTMLFormElement>(null);
  const send = useServerFn(sendContactMessage);
  const delivery = useMutation({
    mutationFn: async (data: typeof empty) => {
      const result = await send({ data });
      if (!result.ok) throw new Error("not delivered");
    },
    onSuccess: () => setValues(empty),
  });
  function submit(e: FormEvent) {
    e.preventDefault();
    if (delivery.isPending) return;
    const parsed = contactSchema.safeParse(values);
    if (parsed.success) {
      setErrors({});
      delivery.mutate(parsed.data);
      return;
    }
    const invalid = new Set(parsed.error.issues.map((i) => String(i.path[0])));
    setErrors(Object.fromEntries(fields.map((f) => [f, invalid.has(f)])));
    const first = fields.find((f) => invalid.has(f));
    if (first) form.current?.querySelector<HTMLElement>(`#contact-${first}`)?.focus();
  }
  const field = (name: Field) => {
    const help = name === "email" ? c.emailHelp : name === "message" ? c.messageHelp : null;
    const described = [
      help && `contact-${name}-help`,
      errors[name] && `contact-${name}-error`,
    ].filter(Boolean);
    const shared = {
      id: `contact-${name}`,
      name,
      value: values[name],
      disabled: !ready || delivery.isPending,
      required: true,
      "aria-invalid": Boolean(errors[name]),
      ...(described.length > 0 && { "aria-describedby": described.join(" ") }),
      onChange: (e: { target: { value: string } }) => {
        const value = e.target.value;
        setValues((v) => ({ ...v, [name]: value }));
        setErrors((v) => ({ ...v, [name]: false }));
      },
    };
    return (
      <div className="contact-field">
        <label htmlFor={shared.id}>{c[name]}</label>
        {help && <p id={`contact-${name}-help`}>{help}</p>}
        {name === "message" ? (
          <textarea {...shared} rows={7} maxLength={3000} />
        ) : (
          <input
            {...shared}
            type={name === "email" ? "email" : "text"}
            autoComplete={name}
            maxLength={name === "email" ? 255 : 100}
          />
        )}
        {errors[name] && (
          <p className="contact-error" id={`contact-${name}-error`}>
            {c[`${name}Error`]}
          </p>
        )}
      </div>
    );
  };
  return (
    <>
      <section className="page-heading">
        <h1>{c.title}</h1>
        <p>{c.sub}</p>
      </section>
      <div className="contact-layout">
        <section className="surface contact-panel">
          {delivery.isSuccess ? (
            <div className="contact-sent" role="status">
              <Leaf size={34} strokeWidth={1.4} />
              <h2>{c.sentTitle}</h2>
              <p>{c.sentText}</p>
              <button className="primary-button" onClick={() => delivery.reset()}>
                {c.another}
              </button>
            </div>
          ) : (
            <form ref={form} onSubmit={submit} noValidate>
              {field("name")}
              {field("email")}
              {field("message")}
              <div className="contact-extra" aria-hidden="true">
                <input
                  name="extra"
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.extra}
                  onChange={(e) => setValues((v) => ({ ...v, extra: e.target.value }))}
                />
              </div>
              <p className="contact-notice">
                {c.notice} <Link to={routes[lang].privacyPolicy}>{c.noticeLink}</Link>.
              </p>
              {delivery.isError && (
                <div className="contact-failed" role="alert">
                  <strong>{c.failTitle}</strong>
                  <p>
                    {c.failText} <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
                  </p>
                </div>
              )}
              <button
                className="primary-button"
                type="submit"
                disabled={!ready || delivery.isPending}
              >
                {delivery.isPending ? c.sending : c.send}
                <Send size={19} />
              </button>
            </form>
          )}
        </section>
        <aside className="contact-who">
          <h2>{c.who}</h2>
          <p>{c.whoText}</p>
          <h3>{c.postalAddress}</h3>
          <p>
            Kjell Mersland
            <br />
            Kościuszki 2 m. 6
            <br />
            09-530 Gąbin
            <br />
            {c.country}
          </p>
          <h3>{c.direct}</h3>
          <a href={`mailto:${SUPPORT_EMAIL}`}>
            <Mail size={19} />
            {SUPPORT_EMAIL}
          </a>
        </aside>
      </div>
    </>
  );
}
