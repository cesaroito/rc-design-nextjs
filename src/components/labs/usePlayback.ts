import { useEffect, useEffectEvent, useState } from "react";

// Reproduz uma sequência passo a passo. `advance` devolve falso quando chega ao fim.
export function usePlayback(interval: number, advance: () => boolean) {
  const [playing, setPlaying] = useState(false);
  const step = useEffectEvent(() => {
    if (!advance()) setPlaying(false);
  });

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => step(), interval);
    return () => clearInterval(timer);
  }, [playing, interval]);

  return [playing, setPlaying] as const;
}
