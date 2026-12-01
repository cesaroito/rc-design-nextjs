"use client";
import { usePathname } from "next/navigation";
import { hasEnglishPage, localizedPath, type LocaleProps } from "@/lib/i18n/routes";
export function LanguageSwitch({locale="pt"}:LocaleProps) { const path=usePathname();const pt=localizedPath(path,"pt");const destination=locale==="en"?pt:hasEnglishPage(pt)?localizedPath(pt,"en"):"/en";return <a href={destination} hrefLang={locale==="en"?"pt-BR":"en"} lang={locale==="en"?"pt-BR":"en"} aria-label={locale==="en"?"Ler em português":"Read in English"} className="inline-flex h-10 min-w-10 items-center justify-center rounded-xl border border-(--line) px-2 text-xs font-semibold text-(--ink) hover:bg-(--surface-alt)">{locale==="en"?"PT":"EN"}</a>; }
