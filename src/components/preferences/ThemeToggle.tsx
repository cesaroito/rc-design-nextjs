"use client";
import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import type { LocaleProps } from "@/lib/i18n/routes";
import { subscribeToTheme } from "@/lib/theme";

export function ThemeToggle({locale="pt"}:LocaleProps) {
  const dark = useSyncExternalStore(subscribeToTheme, () => document.documentElement.dataset.theme === "dark", () => false);
  function toggle() { const theme=dark?"light":"dark";document.documentElement.dataset.theme=theme;try{localStorage.setItem("rino-theme",theme);}catch{} }
  return <button type="button" onClick={toggle} aria-pressed={dark} aria-label={locale==="en"?"Dark theme":"Tema escuro"} title={locale==="en"?"Toggle light and dark theme":"Alternar tema claro e escuro"} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-(--line) text-(--ink) hover:bg-(--surface-alt)"><Moon className="h-4 w-4 theme-logo-light"/><Sun className="h-4 w-4 theme-logo-dark"/></button>;
}
