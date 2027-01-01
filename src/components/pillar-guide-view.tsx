import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ExternalLink,
  Footprints,
  HeartHandshake,
  Leaf,
  Sprout,
} from "lucide-react";
import { routes, type Guide } from "@/lib/i18n";
import { useCopy } from "./ritual-provider";

const icons = { movement: Footprints, social: HeartHandshake, diet: Leaf };
const nia = {
  title: "National Institute on Aging · Cognitive Health and Older Adults",
  href: "https://www.nia.nih.gov/health/brain-health/cognitive-health-and-older-adults",
};
const who = {
  title: "WHO · Guidelines on physical activity and sedentary behaviour (2020)",
  href: "https://www.who.int/publications/i/item/9789240015128",
};
const lancet = {
  title: "The Lancet · Dementia prevention, intervention, and care (2024)",
  href: "https://discovery.ucl.ac.uk/id/eprint/10196488/1/Livingston_Lancet%20Commission%20accepted%20version.pdf",
};
const topics: Guide[] = ["movement", "social", "diet"];

export function PillarGuideView({ guide }: { guide: Guide }) {
  const { t, lang } = useCopy();
  const copy = t.pillarGuides;
  const article = copy[guide];
  const Icon = icons[guide];
  const sources = guide === "movement" ? [who, nia] : [nia, lancet];
  return (
    <article className="pillar-guide">
      <Link className="guide-back" to={routes[lang].today}>
        <ArrowLeft size={18} />
        {t.back}
      </Link>
      <header className={`guide-hero pillar-card ${guide}`}>
        <div className="guide-hero-label">
          <span className="pillar-icon">
            <Icon size={30} strokeWidth={1.4} />
          </span>
          <span className="eyebrow">{t[guide]}</span>
        </div>
        <div className="eyebrow">{copy.eyebrow}</div>
        <h1>{article.title}</h1>
        <p>{article.intro}</p>
      </header>
      <section className="guide-section" aria-labelledby="guide-why">
        <h2 id="guide-why">{copy.why}</h2>
        <div className="method-grid">
          {article.reasons.map(([title, text], i) => (
            <div className="method-card" key={title}>
              <span className="guide-number">0{i + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="guide-action" aria-labelledby="guide-try">
        <div>
          <Sprout size={30} strokeWidth={1.4} />
          <h2 id="guide-try">{copy.try}</h2>
          <p>{article.gentle}</p>
        </div>
        <ol>
          {article.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
      <section className="guide-evidence" aria-labelledby="guide-sources">
        <BookOpen size={28} strokeWidth={1.4} />
        <h2 id="guide-sources">{copy.sources}</h2>
        <p>{article.evidence}</p>
        <div className="guide-source-links">
          {sources.map((source) => (
            <a key={source.href} href={source.href} target="_blank" rel="noreferrer">
              {source.title}
              <ExternalLink size={18} />
            </a>
          ))}
        </div>
        <aside className="guide-note">
          <h3>{copy.noteTitle}</h3>
          <p>{copy.note}</p>
        </aside>
      </section>
      <section className="guide-related" aria-labelledby="guide-related">
        <h2 id="guide-related">{copy.related}</h2>
        <div>
          {topics
            .filter((topic) => topic !== guide)
            .map((topic) => {
              const RelatedIcon = icons[topic];
              return (
                <Link className={`pillar-card ${topic}`} key={topic} to={routes[lang][topic]}>
                  <RelatedIcon size={24} />
                  <span>{t[topic]}</span>
                  <ArrowRight size={20} />
                </Link>
              );
            })}
        </div>
      </section>
      <Link className="primary-button guide-return" to={routes[lang].today}>
        {t.back}
        <ArrowRight size={20} />
      </Link>
    </article>
  );
}
