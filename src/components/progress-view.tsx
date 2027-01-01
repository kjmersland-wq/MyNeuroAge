import { Link } from "@tanstack/react-router";
import { ArrowRight, Brain, TrendingDown, Sparkles, Target } from "lucide-react";
import { useCopy, useRitual } from "./ritual-provider";
import { dateLocales, routes } from "@/lib/i18n";
import { medalIds, personalBest } from "@/lib/ritual";
import { WeekStrip } from "./week-strip";
import { Medal } from "./emblems";
export function ProgressView() {
  const { t, lang } = useCopy();
  const { state } = useRitual();
  const sessions = state.sessions.slice(-14);
  const best = personalBest(state);
  const meanAccuracy = state.sessions.length
    ? Math.round(state.sessions.reduce((s, v) => s + v.accuracy, 0) / state.sessions.length)
    : null;
  const min = Math.min(...sessions.map((s) => s.average), 80);
  const max = Math.max(...sessions.map((s) => s.average), 500);
  const points = sessions
    .map(
      (s, i) =>
        `${sessions.length === 1 ? 300 : 40 + (i / (sessions.length - 1)) * 520},${180 - ((s.average - min) / (max - min)) * 145}`,
    )
    .join(" ");
  return (
    <>
      <section className="page-heading">
        <div className="eyebrow">
          <Sparkles size={16} />
          {t.progress}
        </div>
        <h1>{t.progressTitle}</h1>
        <p>{t.progressSub}</p>
      </section>
      <div className="stats-grid">
        {[
          { Icon: Brain, label: t.sessions, value: state.sessions.length },
          { Icon: TrendingDown, label: t.personalBest, value: best === null ? "—" : `${best} ms` },
          {
            Icon: Target,
            label: t.accuracy,
            value: meanAccuracy === null ? "—" : `${meanAccuracy}%`,
          },
        ].map(({ Icon, label, value }) => (
          <section className="stat-card" key={label}>
            <Icon size={25} strokeWidth={1.4} />
            <span>{label}</span>
            <strong>{value}</strong>
          </section>
        ))}
      </div>
      <section className="surface progress-week">
        <h3>{t.weekOverview}</h3>
        <WeekStrip />
      </section>
      <section className="surface speed-card">
        <h2>{t.speedTitle}</h2>
        <p>{t.speedSub}</p>
        {sessions.length ? (
          <>
            <svg viewBox="0 0 600 235" className="speed-chart" role="img" aria-label={t.speedTitle}>
              <defs>
                <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="currentColor" stopOpacity=".2" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[35, 105, 180].map((y) => (
                <line key={y} x1="40" x2="560" y1={y} y2={y} className="chart-grid" />
              ))}
              <polygon points={`40,200 ${points} 560,200`} fill="url(#chart-fill)" />
              <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2.5" />
              {sessions.map((s, i) => (
                <g key={s.id}>
                  <circle
                    cx={sessions.length === 1 ? 300 : 40 + (i / (sessions.length - 1)) * 520}
                    cy={180 - ((s.average - min) / (max - min)) * 145}
                    r="5"
                    className="chart-point"
                  />
                  {(i === 0 || i === sessions.length - 1) && (
                    <text
                      x={sessions.length === 1 ? 300 : 40 + (i / (sessions.length - 1)) * 520}
                      y="224"
                      textAnchor={sessions.length === 1 ? "middle" : i === 0 ? "start" : "end"}
                    >
                      {new Date(`${s.date}T12:00:00`).toLocaleDateString(dateLocales[lang], {
                        day: "numeric",
                        month: "short",
                      })}
                    </text>
                  )}
                </g>
              ))}
            </svg>
            <p className="chart-summary">
              {sessions.at(-1)?.average} ms · {t.average}
            </p>
          </>
        ) : (
          <div className="empty-state">
            <span className="empty-icon">
              <TrendingDown size={32} strokeWidth={1.2} />
            </span>
            <h3>{t.speedEmpty}</h3>
            <p>{t.speedEmptySub}</p>
            <Link className="primary-button" to={routes[lang].today}>
              {t.startFirst}
              <ArrowRight size={18} />
            </Link>
          </div>
        )}
      </section>
      <section className="keepsakes-section">
        <h2>{t.keepsakes}</h2>
        <p>{t.keepsakeSub}</p>
        <div className="medal-grid">
          {medalIds.map((id, i) => (
            <article className={`medal-card ${state.medals.includes(id) ? "earned" : ""}`} key={id}>
              <Medal index={i} unlocked={state.medals.includes(id)} />
              <h3>{t.medalNames[i]}</h3>
              <p>{t.medalDescriptions[i]}</p>
              <span>{state.medals.includes(id) ? t.unlocked : t.locked}</span>
            </article>
          ))}
        </div>
      </section>
      {state.sessions.length > 0 && (
        <section className="surface history-card">
          <h2>{t.history}</h2>
          <div className="history-table">
            <div className="history-row history-header">
              <span>{t.date}</span>
              <span>{t.pace}</span>
              <span>{t.accuracy}</span>
            </div>
            {[...state.sessions]
              .reverse()
              .slice(0, 10)
              .map((s) => (
                <div className="history-row" key={s.id}>
                  <span>
                    {new Date(`${s.date}T12:00:00`).toLocaleDateString(dateLocales[lang], {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                  <strong>{s.average} ms</strong>
                  <span>{s.accuracy}%</span>
                </div>
              ))}
          </div>
        </section>
      )}
    </>
  );
}
