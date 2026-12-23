import { PageHero } from "@/components/layout/PageHero";
import type { LocaleProps } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import { sanityFetch } from "@/lib/sanity/fetch";
import { siteSettingsQuery } from "@/lib/sanity/queries";
import { ContactPageClient } from "@/components/sections/ContactPageClient";
export const metadata: Metadata = pageMetadata({
    title: "Contato: conte seu desafio",
    description: "Fale com a Rino sobre software, dados e automação. Conte como sua operação funciona hoje e o que precisa mudar, por formulário, e-mail ou WhatsApp.",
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
    return (
        <>
            <PageHero
                locale={locale}
                formation="sphere"
                eyebrow="Fale conosco"
                title="Vamos construir algo juntos?"
                text="Conte o contexto da sua operação e o que precisa mudar. Vamos avaliar juntos os próximos passos."
            />
            <ContactPageClient settings={settings} showPrivacyNotice locale={locale}/>
        </>
    );
}
