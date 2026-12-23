import { Pause, Play } from "lucide-react";
import type { ReactNode } from "react";
import { filterChip } from "@/components/ui/styles";

export function Choices({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p aria-hidden="true" className="mb-2 text-sm text-(--ink-75)">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

export function Chip({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return <button type="button" aria-pressed={selected} onClick={onClick} className={filterChip(selected)}>{children}</button>;
}

interface PlayButtonProps {
  playing: boolean;
  labels: { play: string; pause: string };
  onPlay: (playing: boolean) => void;
}

export function PlayButton({ playing, labels, onPlay }: PlayButtonProps) {
  const Icon = playing ? Pause : Play;
  return (
    <button
      type="button"
      onClick={() => onPlay(!playing)}
      aria-label={playing ? labels.pause : labels.play}
      className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-[#c62d3a] text-white hover:bg-[#a8212e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--accent)"
    >
      <Icon className="size-4" aria-hidden="true" />
    </button>
  );
}
