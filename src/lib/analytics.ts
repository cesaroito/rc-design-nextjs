import { useSyncExternalStore } from "react";

// Sem o identificador do Google Analytics, o site não mede nada nem pede consentimento.
export const measurementId = process.env.NEXT_PUBLIC_GA_ID ?? "";

export type Consent = "granted" | "denied" | null;

const STORAGE_KEY = "rino-consent";
const listeners = new Set<() => void>();

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function readConsent(): Consent {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === "granted" || stored === "denied" ? stored : null;
  } catch {
    return "denied";
  }
}

function clearCookies() {
  const names = document.cookie.split("; ").map((cookie) => cookie.split("=")[0]).filter((name) => name.startsWith("_ga"));
  const root = location.hostname.replace(/^www\./, "");
  for (const name of names) {
    for (const domain of ["", `; domain=.${root}`]) document.cookie = `${name}=; path=/; max-age=0${domain}`;
  }
}

export function setConsent(consent: Consent) {
  try {
    if (consent) localStorage.setItem(STORAGE_KEY, consent);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Sem armazenamento, a escolha não pode ser lembrada e a medição continua desligada.
  }
  // Interrompe também a medição já carregada nesta página.
  Object.assign(window, { [`ga-disable-${measurementId}`]: consent !== "granted" });
  if (consent !== "granted") clearCookies();
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  addEventListener("storage", notify);
  return () => {
    listeners.delete(notify);
    removeEventListener("storage", notify);
  };
}

// No servidor a escolha é desconhecida; "unknown" evita que o aviso apareça antes da leitura.
export const useConsent = () => useSyncExternalStore<Consent | "unknown">(subscribe, readConsent, () => "unknown");

type EventName = "generate_lead" | "contact_click" | "lab_question";

// Nunca envie nome, e-mail, telefone ou texto digitado pela pessoa.
export function track(event: EventName, details: Record<string, string>) {
  if (readConsent() === "granted") window.gtag?.("event", event, details);
}
