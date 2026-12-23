import { states } from "@/lib/open-data/states";
import { selectionColors, type Selection } from "./selection";

const pathOf = (polygons: number[][][]) =>
  polygons.flat().map((ring) => {
    const points = Array.from({ length: ring.length / 2 }, (_, index) => `${ring[index * 2]} ${-ring[index * 2 + 1]}`);
    return `M${points.join("L")}Z`;
  }).join("");

const paths = states.map(({ polygons }) => pathOf(polygons));

interface FlatMapProps {
  label: string;
  // Entre 0 e 1, na ordem dos estados.
  levels: number[];
  selection: Selection;
  onSelect: (state: number) => void;
}

// Mapa plano: aparece antes do 3D e fica no lugar dele quando o aparelho não o suporta.
export function FlatMap({ label, levels, selection, onSelect }: FlatMapProps) {
  return (
    <svg viewBox="-540 -540 1080 1080" role="img" aria-label={label} className="size-full">
      {paths.map((path, state) => {
        const place = selection.indexOf(state);
        const fill = place < 0 ? `color-mix(in oklab, var(--map-high) ${Math.round(levels[state] * 100)}%, var(--map-low))` : `var(${selectionColors[place]})`;
        return <path key={states[state].code} d={path} fill={fill} stroke="var(--page-bg)" strokeWidth={2} className="cursor-pointer" onClick={() => onSelect(state)} />;
      })}
    </svg>
  );
}
