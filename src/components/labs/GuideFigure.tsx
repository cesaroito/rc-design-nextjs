import type { Figure } from "./guide-copy";

const ACCENT = "var(--data-outreach)";
const HIGH = "var(--map-high)";
const LOW = "var(--map-low)";

interface TowerProps {
  x: number;
  height: number;
  color?: string;
  bands?: number;
}

// Torre em perspectiva, com a base sempre na mesma linha.
function Tower({ x, height, color = HIGH, bands = 1 }: TowerProps) {
  const top = 96 - height;
  const side = (shade: number, edge: number, middle: number) =>
    Array.from({ length: bands }, (_, band) => {
      const [low, high] = [(band / bands) * height, ((band + 1) / bands) * height];
      const strength = shade + (band % 2 ? 22 : 0);
      return <path key={`${edge}-${band}`} d={`M${edge} ${96 - low}L${middle} ${110 - low}V${110 - high}L${edge} ${96 - high}Z`} fill={`color-mix(in oklab, ${color} ${strength}%, var(--page-bg))`} />;
    });

  return (
    <g>
      {side(38, x - 26, x)}
      {side(58, x + 26, x)}
      <path d={`M${x - 26} ${top}L${x} ${top - 14}L${x + 26} ${top}L${x} ${top + 14}Z`} fill={color} />
    </g>
  );
}

const hexagonPath = (x: number, y: number, radius: number) =>
  `${Array.from({ length: 6 }, (_, corner) => {
    const angle = (corner * Math.PI) / 3 + Math.PI / 6;
    return `${corner ? "L" : "M"}${(x + radius * Math.cos(angle)).toFixed(1)} ${(y + radius * Math.sin(angle)).toFixed(1)}`;
  }).join("")}Z`;

const honeycomb = [0, 1, 2].flatMap((row) => Array.from({ length: 6 }, (_, column) => ({ key: `${row}-${column}`, x: 38 + column * 26 + (row % 2) * 13, y: 34 + row * 22.5 })));

const figures: Record<Figure, React.ReactNode> = {
  height: <><Tower x={64} height={32} color={LOW} /><Tower x={136} height={64} /></>,
  bands: <Tower x={100} height={72} bands={6} />,
  average: <><Tower x={48} height={70} color={LOW} /><path d="M88 74h20m-7-7 7 7-7 7" fill="none" stroke="var(--ink-75)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /><Tower x={148} height={24} color={ACCENT} /></>,
  leaders: <>{[24, 62, 40, 52, 18].map((height, index) => <Tower key={height} x={32 + index * 34} height={height} color={height > 50 ? ACCENT : LOW} />)}</>,
  hexagon: honeycomb.map(({ key, x, y }) => <path key={key} d={hexagonPath(x, y, 13.5)} fill={key === "1-2" ? HIGH : LOW} />),
  share: honeycomb.map(({ key, x, y }) => <path key={key} d={hexagonPath(x, y, 13.5)} fill={["1-2", "1-3", "0-3"].includes(key) ? ACCENT : LOW} />),
};

export function GuideFigure({ figure }: { figure: Figure }) {
  return <svg viewBox="0 0 200 116" aria-hidden="true" className="mb-5 h-28 w-full rounded-xl bg-(--page-bg)">{figures[figure]}</svg>;
}
