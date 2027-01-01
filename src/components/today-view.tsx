import {
  ArrowRight,
  Brain,
  Check,
  Footprints,
  HeartHandshake,
  Leaf,
  Sparkles,
  Sun,
  Timer,
  Lightbulb,
  ChevronRight,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useCopy, useRitual } from "./ritual-provider";
import { GoldenDrift, LifeTree } from "./life-tree";
import { dateLocales, routes } from "@/lib/i18n";
import { emptyHabits, treeGrowth } from "@/lib/ritual";
import { WeekStrip } from "./week-strip";
import { TrainingSession } from "./training-session";
export function TodayView() {
  const { t, lang } = useCopy();
  const { state, today, ready, toggleHabit } = useRitual();
  const [training, setTraining] = useState(false);
  const habits = state.days[today] ?? emptyHabits();
  const count = Object.values(habits).filter(Boolean).length;
  const growth = treeGrowth(state);
  const previousCount = useRef(count);
  const [celebrations, setCelebrations] = useState(0);
  useEffect(() => {
    if (previousCount.current === 3 && count === 4) setCelebrations((n) => n + 1);
    previousCount.current = count;
  }, [count]);
  const hour = today ? new Date().getHours() : 12;
  const hello = hour < 11 ? t.goodMorning : hour < 18 ? t.goodDay : t.goodEvening;
  const date = today ? new Date(`${today}T12:00:00`) : null;
  const tipIndex = date ? Math.floor(date.getTime() / 86400000) % t.tips.length : 0;
  const pillars = [
    {
      id: "movement" as const,
      Icon: Footprints,
      title: t.movement,
      question: t.movementQuestion,
      meta: t.movementMeta,
    },
    {
      id: "social" as const,
      Icon: HeartHandshake,
      title: t.social,
      question: t.socialQuestion,
      meta: t.socialMeta,
    },
    { id: "diet" as const, Icon: Leaf, title: t.diet, question: t.dietQuestion, meta: t.dietMeta },
  ];
  return (
    <>
      <section className="greeting">
        <div>
          <div className="eyebrow greeting-label">
            {date && (
              <>
                <Sun size={19} />
                {hello} ·{" "}
                {date.toLocaleDateString(dateLocales[lang], {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </>
            )}
          </div>
          <h1>{t.morning}</h1>
        </div>
      </section>
      <section className="hero-card">
        <div className="hero-copy">
          <div className="eyebrow hero-eyebrow">
            <span className="small-gold-dot" />
            {t.heroEyebrow}
          </div>
          <h2>{t.heroTitle}</h2>
          <p className={habits.brain ? "" : "hero-intro"}>
            {habits.brain ? t.sessionLimit : t.heroDescription}
          </p>
          <button
            className="gold-button"
            disabled={!ready || habits.brain}
            onClick={() => setTraining(true)}
          >
            {habits.brain ? <Check size={21} /> : <Brain size={21} />}
            <span>{habits.brain ? t.sessionDone : t.start}</span>
            {!habits.brain && <ArrowRight size={21} />}
          </button>
          <Link className="method-link" to={routes[lang].method}>
            {t.methodLink}
            <ChevronRight size={18} />
          </Link>
          <div className="hero-benefits">
            <span>
              <Leaf size={15} />
              {t.gentle}
            </span>
            <span>
              <Sparkles size={15} />
              {t.adaptive}
            </span>
            <span>
              <Timer size={15} />
              {t.noPressure}
            </span>
          </div>
        </div>
        <div className="hero-art">
          <LifeTree leaves={growth.leaves} blossoms={growth.blossoms} label={t.treeLabel} />
          <p className="tree-caption">
            <strong>
              {growth.leaves.length
                ? t.treeCount
                    .replace("{leaves}", String(growth.leaves.length))
                    .replace("{blossoms}", String(growth.blossoms))
                : t.treeEmpty}
            </strong>
            <span className={growth.leaves.length ? "tree-hint" : ""}>{t.treeHint}</span>
          </p>
        </div>
      </section>
      <section className={`daily-progress ${count === 4 ? "celebrate" : ""}`}>
        <div
          className="completion-ring"
          style={{ "--completion": `${(count / 4) * 100}%` } as React.CSSProperties}
        >
          <span>
            {count}
            <small>/4</small>
          </span>
        </div>
        <div className="daily-progress-copy">
          <h3>{t.dayTitle}</h3>
          <p>
            {t.dayProgress.replace("{count}", String(count))}
            <span className="progress-note"> · {count === 4 ? t.allDone : t.dayEncouragement}</span>
          </p>
        </div>
        <div className="pillar-status" aria-label={t.fourPillars}>
          {[
            { id: "brain", Icon: Brain },
            { id: "movement", Icon: Footprints },
            { id: "social", Icon: HeartHandshake },
            { id: "diet", Icon: Leaf },
          ].map(({ id, Icon }) => (
            <span
              key={id}
              className={`status-circle ${id} ${habits[id as keyof typeof habits] ? "checked" : ""}`}
              title={t[id as "brain" | "movement" | "social" | "diet"]}
            >
              {habits[id as keyof typeof habits] ? (
                <Check size={20} />
              ) : (
                <Icon size={20} strokeWidth={1.4} />
              )}
            </span>
          ))}
        </div>
      </section>
      {
        <section className="crossword-invitation">
          <div>
            <div className="eyebrow">{t.cw.eyebrow}</div>
            <h2>{t.cw.inviteTitle}</h2>
            <p>{t.cw.inviteDescription}</p>
          </div>
          <Link className="primary-button" to={routes[lang].crossword}>
            {t.cw.open}
            <ArrowRight size={20} />
          </Link>
        </section>
      }
      <section className="pillar-section">
        <div className="section-heading">
          <div className="eyebrow">{t.pillarsEyebrow}</div>
          <h2>{t.pillarsTitle}</h2>
          <p>{t.pillarsDescription}</p>
        </div>
        <div className="pillar-grid">
          {pillars.map(({ id, Icon, title, question, meta }, i) => (
            <article key={id} className={`pillar-card ${id} ${habits[id] ? "celebrate" : ""}`}>
              <div className="pillar-card-top">
                <span className="pillar-icon">
                  <Icon size={27} strokeWidth={1.35} />
                </span>
                <span className="pillar-number">0{i + 2}</span>
              </div>
              <h3>
                <Link className="pillar-title-link" to={routes[lang][id]}>
                  {title}
                </Link>
              </h3>
              <p>{question}</p>
              <div className="pillar-meta">{meta}</div>
              <Link
                className="pillar-learn-link"
                to={routes[lang][id]}
                aria-label={`${t.pillarGuides.learn}: ${title}`}
              >
                {t.pillarGuides.learn}
                <ArrowRight size={18} />
              </Link>
              <button
                className={`habit-button ${habits[id] ? "completed" : ""}`}
                aria-pressed={habits[id]}
                aria-label={`${habits[id] ? t.undo : t.markDone}: ${title}`}
                onClick={() => toggleHabit(id)}
                disabled={!ready}
              >
                <span className="habit-checkbox">{habits[id] && <Check size={16} />}</span>
                {habits[id] ? t.done : t.markDone}
              </button>
            </article>
          ))}
        </div>
      </section>
      <div className="bottom-grid">
        <section className="week-card">
          <div className="card-heading">
            <h3>{t.weekTitle}</h3>
            <Link className="text-link" to={routes[lang].progress}>
              {t.viewProgress}
              <ChevronRight size={16} />
            </Link>
          </div>
          <WeekStrip />
          <div className="week-caption">
            <span className="tiny-dot brain" />
            {t.brain}
            <span className="tiny-dot movement" />
            {t.movement}
            <span className="tiny-dot social" />
            {t.social}
            <span className="tiny-dot diet" />
            {t.diet}
          </div>
        </section>
        <aside className="tip-card">
          <div className="eyebrow">
            <Lightbulb size={17} />
            {t.dailyTip}
          </div>
          <p>{t.tips[tipIndex] ?? t.tips[0]}</p>
          <span>
            <Leaf size={15} />
            {t.tipFoot}
          </span>
        </aside>
      </div>
      {celebrations > 0 && <GoldenDrift key={celebrations} />}
      {training && <TrainingSession onClose={() => setTraining(false)} />}
    </>
  );
}
