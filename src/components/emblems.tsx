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
export function Botanical() {
  return (
    <svg className="botanical" viewBox="0 0 360 380" fill="none" aria-hidden="true">
      <circle cx="200" cy="183" r="148" stroke="currentColor" strokeOpacity=".14" />
      <circle cx="200" cy="183" r="117" stroke="currentColor" strokeOpacity=".1" />
      <path
        d="M152 371C181 286 173 194 245 69M178 280C107 227 84 190 80 150M190 232c61-30 101-68 114-109M207 171c-31-39-41-74-30-112"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {[
        [177, 267, -55],
        [178, 244, -50],
        [182, 216, -35],
        [194, 182, -25],
        [209, 151, -10],
        [225, 113, 10],
        [165, 254, 120],
        [140, 226, 110],
        [114, 197, 110],
        [94, 170, 120],
        [216, 213, 50],
        [248, 190, 45],
        [272, 164, 40],
        [290, 139, 20],
        [200, 149, 150],
        [182, 115, 165],
        [179, 84, 170],
      ].map(([x, y, r], i) => (
        <ellipse
          key={i}
          cx={x}
          cy={y}
          rx="13"
          ry="32"
          transform={`rotate(${r} ${x} ${y})`}
          stroke="currentColor"
          fill="currentColor"
          fillOpacity=".035"
          strokeWidth="1"
        />
      ))}
      <circle cx="245" cy="59" r="3" fill="currentColor" />
      <path d="M315 62v16m-8-8h16M72 275v12m-6-6h12" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
