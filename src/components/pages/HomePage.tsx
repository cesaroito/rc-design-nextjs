import { DataStory } from "@/components/data-story/DataStory";
import { CasesPanel } from "@/components/home/CasesPanel";
import { ContactPanel } from "@/components/home/ContactPanel";
import { HowWeStartSection } from "@/components/sections/HowWeStartSection";
import type { LocaleProps } from "@/lib/i18n/routes";
import { commercialDescription, pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata({
  title: "Software sob medida, dados e automação para empresas",
  description: commercialDescription,
  path: "/",
});

export default function HomePage({ locale = "pt" }: LocaleProps) {
  return (
    <DataStory
      locale={locale}
      cases={<>
        <CasesPanel locale={locale} />
        <div className="pointer-events-auto"><HowWeStartSection locale={locale} containerClass="container-rc" /></div>
      </>}
      contact={<ContactPanel locale={locale} />}
    />
  );
}
