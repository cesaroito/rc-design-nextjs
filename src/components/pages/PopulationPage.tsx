import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { HowItWasMade } from "@/components/labs/HowItWasMade";
import { populationCopy } from "@/components/labs/population-copy";
import { PopulationExplorer } from "@/components/labs/PopulationExplorer";
import { ClosingCta } from "@/components/layout/ClosingCta";
import type { LocaleProps } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata({
  title: "Mapa 3D da densidade populacional do Brasil",
  description: "Mapa 3D interativo da população brasileira com dados do Censo 2022: veja quanto do território cada parte da população ocupa.",
  path: "/labs/populacao",
});

export default function PopulationPage({ locale = "pt" }: LocaleProps) {
  const { source, how, closing } = populationCopy[locale];

  return (
    <>
      <BreadcrumbJsonLd locale={locale} path="/labs/populacao" title="Mapa 3D da densidade populacional do Brasil" section={{ path: "/labs", title: "Labs" }} />
      <PopulationExplorer
        locale={locale}
        source={
          <p className="max-w-3xl pb-16 text-sm leading-relaxed text-(--ink-75)">
            <a className="underline underline-offset-4" href="https://geoftp.ibge.gov.br/recortes_para_fins_estatisticos/grade_estatistica/censo_2022/">{source.grid}</a>, {source.text}
          </p>
        }
      />
      <HowItWasMade {...how} />
      <ClosingCta locale={locale} title={closing.title} text={closing.text} />
    </>
  );
}
