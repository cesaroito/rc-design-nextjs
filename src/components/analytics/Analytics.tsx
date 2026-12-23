"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect } from "react";
import { filterChip } from "@/components/ui/styles";
import { measurementId, setConsent, track, useConsent } from "@/lib/analytics";
import { localizedPath, type Locale } from "@/lib/i18n/routes";

const copies = {
  pt: {
    label: "Medição de visitas",
    text: "Podemos usar o Google Analytics para saber quais páginas ajudam mais? Sem publicidade, e o site funciona igual se você recusar.",
    policy: "Política de Privacidade",
    accept: "Aceitar",
    decline: "Recusar",
  },
  en: {
    label: "Visit measurement",
    text: "May we use Google Analytics to learn which pages help the most? No advertising, and the site works the same if you decline.",
    policy: "Privacy Policy",
    accept: "Accept",
    decline: "Decline",
  },
};

// Contatos por WhatsApp e e-mail, em qualquer página.
function trackContact(event: MouseEvent) {
  const href = event.target instanceof Element ? event.target.closest("a")?.href : undefined;
  if (href?.startsWith("mailto:")) track("contact_click", { method: "email" });
  else if (href && /^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) track("contact_click", { method: "whatsapp" });
}

// O Google Analytics só é baixado depois do aceite.
export function Analytics({ locale }: { locale: Locale }) {
  const consent = useConsent();
  const copy = copies[locale];

  useEffect(() => {
    document.addEventListener("click", trackContact);
    return () => document.removeEventListener("click", trackContact);
  }, []);

  if (!measurementId) return null;
  if (consent === "granted") {
    return (
      <>
        <Script id="ga-setup">{`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag("consent","default",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});gtag("js",new Date());gtag("config",${JSON.stringify(measurementId)},{allow_google_signals:false,allow_ad_personalization_signals:false})`}</Script>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} strategy="lazyOnload" />
      </>
    );
  }
  if (consent !== null) return null;

  return (
    <section aria-label={copy.label} className="fixed inset-x-4 bottom-4 z-50 rounded-2xl border border-(--line) bg-(--surface) p-5 text-(--ink) shadow-xl sm:left-auto sm:max-w-sm">
      <p className="mb-4 text-sm leading-relaxed">
        {copy.text} <Link href={localizedPath("/privacidade", locale)} className="text-(--accent) underline underline-offset-4">{copy.policy}</Link>
      </p>
      <div className="flex gap-2">
        <button type="button" onClick={() => setConsent("granted")} className={filterChip(false)}>{copy.accept}</button>
        <button type="button" onClick={() => setConsent("denied")} className={filterChip(false)}>{copy.decline}</button>
      </div>
    </section>
  );
}
