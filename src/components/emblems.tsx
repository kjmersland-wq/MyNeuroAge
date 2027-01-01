import { Brain, Sparkles, Leaf, Eye, Heart, Sun, Award } from "lucide-react";
export function BrandMark() {
  return (
    <span className="brand-mark">
      <Brain size={29} strokeWidth={1.4} />
      <span className="brand-spark">
        <Sparkles size={11} />
      </span>
    </span>
  );
}
export function Medal({ index = 0, unlocked = false }: { index?: number; unlocked?: boolean }) {
  const Icon = [Sparkles, Sun, Leaf, Eye, Heart][index] ?? Award;
  return (
    <div className={`medal ${unlocked ? "unlocked" : ""}`}>
      <div className="medal-inner">
        <Icon size={30} strokeWidth={1.25} />
      </div>
      <svg className="medal-laurel" viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <path
          d="M34 80C10 70 8 41 24 23M66 80c24-10 26-39 10-57"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        {[0, 1, 2, 3, 4].map((n) => (
          <g key={n} transform={`rotate(${n * 13} 50 50)`}>
            <path
              d="M20 57q-9-3-8-11 9 1 10 9M80 57q9-3 8-11-9 1-10 9"
              stroke="currentColor"
              strokeWidth="1.2"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
