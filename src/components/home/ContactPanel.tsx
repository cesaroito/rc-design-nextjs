import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { localizedPath, type Locale } from "@/lib/i18n/routes";
import { translate } from "@/lib/i18n/translate";
import { sanityFetch } from "@/lib/sanity/fetch";
import { siteSettingsQuery } from "@/lib/sanity/queries";
import { whatsappUrl } from "@/lib/utils";
import { homeCopy } from "./copy";

interface Settings {
  contact?: { email?: string; whatsapp?: string; whatsappMessage?: string };
}

const buttonClass = "inline-flex items-center justify-center gap-2 rounded-xl px-6 py-4 font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--accent)";
const placeholderPhone = "5511999999999";

export async function ContactPanel({ locale }: { locale: Locale }) {
  const settings = await sanityFetch<Settings | null>({ query: siteSettingsQuery, tags: ["settings"] });
  const copy = homeCopy[locale];
  const email = settings?.contact?.email?.trim() || "dev@rcdesign.com.br";
  const phone = settings?.contact?.whatsapp?.replace(/\D/g, "") ?? "";
  const hasWhatsApp = phone !== placeholderPhone && phone.length >= 10 && phone.length <= 15;
  const message = settings?.contact?.whatsappMessage || "Olá! Vim pelo site da Rino e quero conversar sobre um projeto.";

  return (
    <section className="container-rc flex min-h-[calc(100svh-4rem)] items-end py-14 lg:items-center" aria-labelledby="contact-title">
      <div className="pointer-events-auto max-w-lg lg:max-w-[38vw] xl:max-w-lg">
        <h2 id="contact-title" className="mb-5 text-4xl font-semibold leading-[1.05] tracking-tight text-balance md:text-6xl lg:text-5xl xl:text-6xl">{copy.contactTitle}</h2>
        <p className="mb-7 text-lg leading-relaxed text-(--ink-80)">{copy.contactText}</p>
        <div className="mb-7 flex flex-col gap-3 sm:flex-row">
          <Link href={localizedPath("/contato", locale)} className={`${buttonClass} bg-[#c62d3a] text-white hover:bg-[#a8212e]`}>
            {copy.contactButton} <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          {hasWhatsApp && (
            <a href={whatsappUrl(phone, translate(message, locale))} target="_blank" rel="noopener noreferrer" className={`${buttonClass} border border-(--ink)/25 bg-(--story-bg)/70 hover:border-(--ink)/50`}>
              <MessageCircle className="size-5" aria-hidden="true" /> {copy.whatsapp}
            </a>
          )}
        </div>
        <p className="text-(--ink-80)">
          {copy.preferEmail} <a href={`mailto:${email}`} className="break-all rounded underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--accent)">{email}</a>
        </p>
      </div>
    </section>
  );
}
