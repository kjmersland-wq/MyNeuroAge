import { ExternalLink } from "lucide-react";
import { legal, type LegalPage } from "@/lib/legal";
import { useCopy } from "./ritual-provider";
export function LegalView({ page }: { page: LegalPage }) {
  const { lang } = useCopy();
  const copy = legal[lang][page];
  return (
    <article className="legal-page">
      <header className="page-heading">
        <h1>{copy.title}</h1>
        <p>{copy.intro}</p>
        <p className="legal-date">{legal[lang].updated}</p>
      </header>
      {copy.sections.map((section) => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          <div>
            {section.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
            {section.items.length > 0 && (
              <ul>
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {section.links.map(({ label, href }) => (
              <a key={href} href={href} target="_blank" rel="noreferrer">
                {label}
                <ExternalLink size={16} />
              </a>
            ))}
          </div>
        </section>
      ))}
    </article>
  );
}
