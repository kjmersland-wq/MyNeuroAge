import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  Focus,
  Layers,
  Scale,
  SlidersHorizontal,
  Sprout,
} from "lucide-react";
import { useCopy } from "./ritual-provider";
import { routes } from "@/lib/i18n";
const stepIcons = [Focus, SlidersHorizontal, Layers];
const sources = [
  { Icon: BookOpen, href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12884427/" },
  { Icon: Scale, href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13284741/" },
  { Icon: Sprout, href: "https://doi.org/10.1016/s0140-6736(24)01296-0" },
];
export function MethodView() {
  const { t, lang } = useCopy();
  return (
    <>
      <section className="page-heading">
        <h1>{t.methodTitle}</h1>
        <p>{t.methodSub}</p>
      </section>
      <section>
        <h2 className="method-section-title">{t.methodHow}</h2>
        <div className="method-grid">
          {t.methodSteps.map(([title, text], i) => {
            const Icon = stepIcons[i] ?? Focus;
            return (
              <article className="method-card" key={title}>
                <Icon size={32} strokeWidth={1.4} />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            );
          })}
        </div>
      </section>
      <section>
        <h2 className="method-section-title">{t.evidenceTitle}</h2>
        <div className="method-grid">
          {sources.map(({ Icon, href }, i) => (
            <article className="method-card" key={href}>
              <Icon size={32} strokeWidth={1.4} />
              <h3>{t.evidence[i]?.[0]}</h3>
              <p>{t.evidence[i]?.[1]}</p>
              <a
                className="text-link"
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={`${t.readSource}: ${t.evidence[i]?.[0]}`}
              >
                {t.readSource}
                <ExternalLink size={16} />
              </a>
            </article>
          ))}
        </div>
      </section>
      <section className="method-caveat">
        <h2>{t.caveatTitle}</h2>
        <p>{t.caveat}</p>
        <Link className="gold-button" to={routes[lang].today}>
          {t.back}
          <ArrowRight size={20} />
        </Link>
      </section>
    </>
  );
}
