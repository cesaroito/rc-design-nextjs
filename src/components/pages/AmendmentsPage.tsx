import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { amendmentsCopy } from "@/components/labs/amendments-copy";
import { AmendmentsExplorer } from "@/components/labs/AmendmentsExplorer";
import { HowItWasMade } from "@/components/labs/HowItWasMade";
import { ClosingCta } from "@/components/layout/ClosingCta";
import type { LocaleProps } from "@/lib/i18n/routes";
import { unlocated, updatedAt } from "@/lib/open-data/amendments";
import { formatReais } from "@/lib/open-data/expenses";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata({
  title: "Mapa das emendas parlamentares por cidade",
  description: "Mapa 3D interativo das emendas parlamentares por município, com dados do Portal da Transparência: compare o total e o valor por habitante.",
  path: "/labs/emendas",
});

export default function AmendmentsPage({ locale = "pt" }: LocaleProps) {
  const { source, how, closing } = amendmentsCopy[locale];
  const date = locale === "en" ? updatedAt : updatedAt.split("-").reverse().join("/");

  return (
    <>
      <BreadcrumbJsonLd locale={locale} path="/labs/emendas" title="Mapa das emendas parlamentares por cidade" section={{ path: "/labs", title: "Labs" }} />
      <AmendmentsExplorer
        locale={locale}
        source={
          <div className="max-w-3xl space-y-3 pb-16 text-sm leading-relaxed text-(--ink-75)">
            <p><a className="underline underline-offset-4" href="https://portaldatransparencia.gov.br/download-de-dados/emendas-parlamentares">{source.name}</a>, {source.text(date, formatReais(unlocated, locale))}</p>
            <p>{source.projectText} <a className="underline underline-offset-4" href="https://deolhoemvoce.com.br">{source.project}</a>.</p>
          </div>
        }
      />
      <HowItWasMade {...how} />
      <ClosingCta locale={locale} title={closing.title} text={closing.text} />
    </>
  );
}
