import { labsCopy } from "@/components/labs/copy";
import { BrazilExplorer } from "@/components/labs/BrazilExplorer";
import { HowItWasMade } from "@/components/labs/HowItWasMade";
import { ClosingCta } from "@/components/layout/ClosingCta";
import type { LocaleProps } from "@/lib/i18n/routes";
import { expenses } from "@/lib/open-data/expenses";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata({
  title: "Mapa 3D dos gastos da cota parlamentar por estado",
  description: "Mapa 3D interativo da cota parlamentar com dados abertos da Câmara dos Deputados: gire, avance os meses e compare os gastos dos estados.",
  path: "/labs",
});

export default function LabsPage({ locale = "pt" }: LocaleProps) {
  const { source, how, closing } = labsCopy[locale];
  const updatedAt = locale === "en" ? expenses.updatedAt : expenses.updatedAt.split("-").reverse().join("/");

  return (
    <>
      <BrazilExplorer
        locale={locale}
        source={
          <p className="max-w-3xl pb-16 text-sm leading-relaxed text-(--ink-75)">
            <a className="underline underline-offset-4" href="https://dadosabertos.camara.leg.br/">{source.expenses}</a>, {source.text(updatedAt)} {source.map}
          </p>
        }
      />
      <HowItWasMade {...how} />
      <ClosingCta locale={locale} title={closing.title} text={closing.text} />
    </>
  );
}
