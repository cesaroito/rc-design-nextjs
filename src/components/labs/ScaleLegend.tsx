export function ScaleLegend({ from, to }: { from: string; to: string }) {
  return (
    <span className="flex items-center gap-2">
      {from}
      <span aria-hidden="true" className="h-2 w-24 rounded-full bg-linear-to-r from-(--map-low) to-(--map-high)" />
      {to}
    </span>
  );
}
