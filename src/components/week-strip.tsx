import { useCopy, useRitual } from "./ritual-provider";
import { dateKey, emptyHabits, type Pillar } from "@/lib/ritual";
import { dateLocales } from "@/lib/i18n";
export function WeekStrip() {
  const { lang, t } = useCopy();
  const { state, today } = useRitual();
  const end = today ? new Date(`${today}T12:00:00`) : new Date("2027-01-01T12:00:00");
  const monday = new Date(end);
  monday.setDate(end.getDate() - ((end.getDay() + 6) % 7));
  return (
    <div className="week-strip">
      {Array.from({ length: 7 }, (_, i) => {
        const date = new Date(monday);
        date.setDate(monday.getDate() + i);
        const key = dateKey(date);
        const habits = state.days[key] ?? emptyHabits();
        return (
          <div key={key} className={`week-day ${key === today ? "current" : ""}`}>
            <span>{date.toLocaleDateString(dateLocales[lang], { weekday: "short" })}</span>
            <strong>{date.getDate()}</strong>
            <div className="day-dots">
              {(["brain", "movement", "social", "diet"] as Pillar[]).map((p) => (
                <i
                  key={p}
                  className={`tiny-dot ${p} ${habits[p] ? "filled" : ""}`}
                  title={`${t[p]}: ${habits[p] ? t.done : t.locked}`}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
