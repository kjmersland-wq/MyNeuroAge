import { memo } from "react";
import type { Pillar } from "@/lib/ritual";
interface Branch {
  path: string;
  width: number;
}
interface Slot {
  x: number;
  y: number;
  angle: number;
  order: number;
}
/** Small seeded generator: the same beautiful tree on every device and on the server. */
function seeded(seed: number) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}
const round = (n: number) => Math.round(n * 10) / 10;
function growTree() {
  const random = seeded(1847);
  const branches: Branch[] = [];
  const slots: Slot[] = [];
  const grow = (x: number, y: number, angle: number, length: number, depth: number) => {
    const bend = angle + (random() - 0.5) * 0.35;
    const endX = x + Math.cos(angle) * length;
    const endY = y + Math.sin(angle) * length;
    const midX = x + Math.cos(bend) * length * 0.55;
    const midY = y + Math.sin(bend) * length * 0.55;
    branches.push({
      path: `M${round(x)} ${round(y)}Q${round(midX)} ${round(midY)} ${round(endX)} ${round(endY)}`,
      width: round(Math.max(0.8, 11 * Math.pow(0.6, depth))),
    });
    if (depth >= 4)
      slots.push({
        x: round(endX),
        y: round(endY),
        angle: round((angle * 180) / Math.PI + (random() - 0.5) * 80),
        order: random(),
      });
    if (depth === 6) return;
    const spread = 0.34 + random() * 0.2;
    grow(endX, endY, angle - spread, length * (0.76 + random() * 0.1), depth + 1);
    grow(endX, endY, angle + spread, length * (0.76 + random() * 0.1), depth + 1);
  };
  grow(210, 400, -Math.PI / 2, 92, 0);
  return { branches, slots: slots.sort((a, b) => a.order - b.order) };
}
const tree = growTree();
const MAX_BLOSSOMS = 24;
const MAX_LEAVES = tree.slots.length - MAX_BLOSSOMS;
export const LifeTree = memo(function LifeTree({
  leaves,
  blossoms,
  label,
}: {
  leaves: Pillar[];
  blossoms: number;
  label: string;
}) {
  const shown = leaves.slice(-MAX_LEAVES);
  const flowers = tree.slots.slice(-Math.min(MAX_BLOSSOMS, blossoms) || tree.slots.length);
  return (
    <svg className="life-tree" viewBox="0 0 420 415" role="img" aria-label={label}>
      <defs>
        <radialGradient id="tree-glow">
          <stop offset="0%" stopColor="var(--gold-light)" stopOpacity=".3" />
          <stop offset="100%" stopColor="var(--gold-light)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="210" cy="180" r="205" fill="url(#tree-glow)" />
      <path d="M95 402q115-9 230 0" className="tree-branch" fill="none" strokeWidth="1.5" />
      <g className="tree-crown">
        {tree.branches.map((b) => (
          <path key={b.path} d={b.path} className="tree-branch" fill="none" strokeWidth={b.width} />
        ))}
        {tree.slots.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r="2.2" className="tree-bud" />
        ))}
        {shown.map((pillar, i) => {
          const slot = tree.slots[i];
          if (!slot) return null;
          return (
            <g key={i} transform={`translate(${slot.x} ${slot.y}) rotate(${slot.angle})`}>
              <path
                d="M-2 0C4-11 17-11 24 0 17 11 4 11-2 0Z"
                className={`tree-leaf ${pillar}`}
                style={{ animationDelay: `${Math.min(i * 22, 900)}ms` }}
              />
            </g>
          );
        })}
        {blossoms > 0 &&
          flowers.map((slot) => (
            <g key={`${slot.x}-${slot.y}`} transform={`translate(${slot.x} ${slot.y})`}>
              <g className="tree-blossom">
                {[0, 72, 144, 216, 288].map((r) => (
                  <circle key={r} cy="-7" r="5.5" transform={`rotate(${r})`} />
                ))}
                <circle r="4" />
              </g>
            </g>
          ))}
      </g>
    </svg>
  );
});
export function GoldenDrift() {
  return (
    <div className="golden-drift" aria-hidden="true">
      {Array.from({ length: 22 }, (_, i) => (
        <i
          key={i}
          style={
            {
              "--x": `${(i * 37 + 5) % 100}%`,
              "--d": `${(i % 8) * 0.22}s`,
              "--t": `${3.4 + (i % 5) * 0.45}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
