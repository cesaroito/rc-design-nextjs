import { localizeView } from "@/lib/i18n/view";
import type { LocaleProps } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import { sanityFetch } from "@/lib/sanity/fetch";
import { siteSettingsQuery } from "@/lib/sanity/queries";
import { ContactPageClient } from "@/components/sections/ContactPageClient";
export const metadata: Metadata = pageMetadata({
    title: "Contato",
    description: "Fale com a Rino sobre software, dados e automação. Conte o seu desafio para definirmos os próximos passos.",
    path: "/contato",
});
interface SiteSettings {
    contact?: {
        email?: string;
        whatsapp?: string;
        whatsappMessage?: string;
        city?: string;
    };
    social?: {
        linkedin?: string;
        github?: string;
    };
}
export default async function ContatoPage({ locale = "pt" }: LocaleProps = {}) {
    const settings = await sanityFetch<SiteSettings>({
        query: siteSettingsQuery,
        tags: ["settings"],
    });
    return localizeView((<>
      {/* Hero da página */}
      <div className="px-4 md:px-6 py-12 md:py-16 border-b border-(--line) bg-(--surface)">
        <div className="max-w-7xl mx-auto">
          <div className="text-xs font-semibold text-(--accent) uppercase tracking-widest mb-3 font-(family-name:--font-dm-sans)">
            Fale conosco
          </div>
          <h1 className="font-(family-name:--font-plus-jakarta) font-semibold text-(--ink) text-3xl md:text-5xl leading-tight mb-4">
            Vamos construir
            <br className="hidden md:block"/> algo juntos?
          </h1>
          <p className="text-[color:var(--ink-65)] text-lg max-w-2xl font-(family-name:--font-dm-sans)">
            Conte o contexto da sua operação e o que precisa mudar. Vamos avaliar
            juntos os próximos passos.
          </p>
        </div>
      </div>

      {/* Formulário */}
      <ContactPageClient settings={settings} showPrivacyNotice locale={locale}/>
    </>), locale);
}
