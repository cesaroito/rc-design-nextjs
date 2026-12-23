import { labsCopy } from "@/components/labs/copy";
import { BrazilExplorer } from "@/components/labs/BrazilExplorer";
import { ClosingCta } from "@/components/layout/ClosingCta";
import { sectionHeading } from "@/components/ui/styles";
import type { LocaleProps } from "@/lib/i18n/routes";
import { expenses } from "@/lib/open-data/expenses";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata({
  title: "Labs: o Brasil em relevo",
  description: "Mapa 3D interativo com dados abertos da Câmara dos Deputados: gire, avance os meses e compare os estados.",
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
      <section aria-labelledby="how-title" className="border-t border-(--line) bg-(--surface-alt)/40 py-16 md:py-24">
        <div className="container-rc grid gap-10 lg:grid-cols-[1fr_2.4fr] lg:gap-16">
          <h2 id="how-title" className={sectionHeading}>{how.title}</h2>
          <dl className="grid gap-8 md:grid-cols-3">
            {how.items.map(({ title, text }) => (
              <div key={title}>
                <dt className="mb-2 text-lg font-semibold">{title}</dt>
                <dd className="leading-relaxed text-(--ink-80)">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <ClosingCta locale={locale} title={closing.title} text={closing.text} />
    </>
  );
}
