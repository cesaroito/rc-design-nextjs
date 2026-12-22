import type { ReactNode } from "react";
import { DotScene } from "@/components/dots/DotScene";
import type { FormationName } from "@/components/dots/formations";
import { displayHeading, eyebrow as eyebrowClass, lead } from "@/components/ui/styles";
import type { LocaleProps } from "@/lib/i18n/routes";
import { translate } from "@/lib/i18n/translate";

interface PageHeroProps extends LocaleProps {
  eyebrow: string;
  title: string;
  text: string;
  formation: FormationName;
  children?: ReactNode;
}

// Abertura das páginas internas: texto de um lado, cena de pontos do outro.
export function PageHero({ eyebrow, title, text, formation, children, locale }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-(--line) bg-(--page-bg)">
      <div className="h-60 lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[54%]">
        <DotScene formation={formation} />
      </div>
      <div className="container-rc relative flex flex-col justify-center pb-12 lg:min-h-[30rem] lg:py-20">
        <div className="lg:max-w-[38vw] xl:max-w-lg">
          <p className={`mb-4 ${eyebrowClass}`}>{translate(eyebrow, locale)}</p>
          <h1 className={`mb-5 ${displayHeading}`}>{translate(title, locale)}</h1>
          <p className={lead}>{translate(text, locale)}</p>
          {children && <div className="mt-8">{children}</div>}
        </div>
      </div>
    </section>
  );
}
