interface MapTooltipProps {
  x: number;
  y: number;
  label: string;
  value: string;
}

export function MapTooltip({ x, y, label, value }: MapTooltipProps) {
  return (
    <div
      role="status"
      className="pointer-events-none fixed z-40 rounded-lg border border-(--line) bg-(--surface) px-3 py-2 text-sm whitespace-nowrap shadow-xl"
      style={{ left: x, top: y, transform: "translate(-50%, calc(-100% - 16px))" }}
    >
      <span className="text-(--ink-75)">{label}</span>{" "}
      <strong className="font-mono font-normal">{value}</strong>
    </div>
  );
}
