import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { lead, primaryButton, secondaryButton, sectionHeading } from "@/components/ui/styles";
import { localizedPath, type LocaleProps } from "@/lib/i18n/routes";
import { translate } from "@/lib/i18n/translate";

interface ClosingCtaProps extends LocaleProps {
  title: string;
  text: string;
  button?: string;
  secondary?: { href: string; label: string };
}

export function ClosingCta({ title, text, button = "Conte seu desafio", secondary, locale = "pt" }: ClosingCtaProps) {
  return (
    <section className="border-t border-(--line) bg-(--page-bg)">
      <div className="container-rc grid gap-8 py-16 md:py-24 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="max-w-2xl">
          <h2 className={`mb-4 ${sectionHeading}`}>{translate(title, locale)}</h2>
          <p className={lead}>{translate(text, locale)}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href={localizedPath("/contato", locale)} className={primaryButton}>
            {translate(button, locale)} <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          {secondary && <Link href={localizedPath(secondary.href, locale)} className={secondaryButton}>{translate(secondary.label, locale)}</Link>}
        </div>
      </div>
    </section>
  );
}
