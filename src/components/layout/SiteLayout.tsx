import { localizeView } from "@/lib/i18n/view";
import type { LocaleProps } from "@/lib/i18n/routes";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { sanityFetch } from "@/lib/sanity/fetch";
import { siteSettingsQuery } from "@/lib/sanity/queries";
import { getCatalog } from "@/lib/catalog/fetch";
interface SiteSettings {
    siteTitle?: string;
    logo?: {
        asset: {
            url: string;
        };
        alt?: string;
    };
    logoDark?: {
        asset: {
            url: string;
        };
        alt?: string;
    };
    contact?: {
        email?: string;
        whatsapp?: string;
        whatsappMessage?: string;
        city?: string;
    };
    social?: {
        linkedin?: string;
        github?: string;
        instagram?: string;
        twitter?: string;
    };
}
export default async function SiteLayout({ children, locale = "pt" }: {
    children: React.ReactNode;
} & LocaleProps) {
    const [settings, products] = await Promise.all([
        sanityFetch<SiteSettings>({ query: siteSettingsQuery, tags: ["settings"] }),
        getCatalog(),
    ]);
    return localizeView((<>
      <Header settings={settings} locale={locale}/>
      <main className="min-h-dvh">{children}</main>
      <Footer settings={settings} products={products} locale={locale}/>
    </>), locale);
}
