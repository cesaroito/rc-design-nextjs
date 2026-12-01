import { localizeView } from "@/lib/i18n/view";
import type { LocaleProps } from "@/lib/i18n/routes";
import { LegalPage } from "@/components/legal/LegalPage";
import { pageMetadata } from "@/lib/page-metadata";
export const metadata = pageMetadata({
    title: "Política de Privacidade",
    description: "Saiba como a Rino utiliza os dados de contato e como solicitar informações sobre sua privacidade.",
    path: "/privacidade",
});
export default function Page({ locale = "pt" }: LocaleProps = {}) {
    return localizeView(<LegalPage document="privacidade" title="Política de Privacidade" locale={locale}/>, locale);
}
