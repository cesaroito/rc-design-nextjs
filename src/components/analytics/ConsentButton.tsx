"use client";

import { measurementId, setConsent } from "@/lib/analytics";

// Reabre o aviso para quem quiser mudar de ideia.
export function ConsentButton({ children }: { children: string }) {
  if (!measurementId) return null;
  return <button type="button" onClick={() => setConsent(null)} className="text-sm text-white/75 transition-colors hover:text-white">{children}</button>;
}
