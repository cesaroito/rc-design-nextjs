import { commercialDescription } from "@/lib/page-metadata";
import type { Metadata, Viewport } from "next";
import "@/app/globals.css";
import { fontVariables } from "@/lib/fonts";
import { translate } from "@/lib/i18n/translate";
import type { Locale } from "@/lib/i18n/routes";
import { GoogleTagManager } from "@next/third-parties/google";
import { sanityFetch } from "@/lib/sanity/fetch";
import { siteSettingsQuery } from "@/lib/sanity/queries";
import { OrganizationJsonLd, WebSiteJsonLd } from "@/components/JsonLd";

interface SiteSettings {
  siteTitle?: string;
  siteDescription?: string;
  siteUrl?: string;
  gtmId?: string;
  logo?: { asset: { url: string } };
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
  };
}

export async function rootMetadata(locale: Locale): Promise<Metadata> {
  const settings = await sanityFetch<SiteSettings>({
    query: siteSettingsQuery,
    tags: ["settings"],
  });

  const title = settings?.siteTitle ?? "Rino";
  const description = translate(commercialDescription, locale);
  const url = settings?.siteUrl ?? "https://rcdesign.com.br";

  return {
    metadataBase: new URL(url),
    title: {
      default: `${title} — ${locale === "en" ? "Software, data and automation" : "Software, dados e automação"}`,
      template: `%s | ${title}`,
    },
    description,
    authors: [{ name: title, url }],
    creator: title,
    keywords: [
      "desenvolvimento web",
      "análise de dados",
      "inteligência artificial",
      "dashboard",
      "games corporativos",
      "São Paulo",
    ],
    openGraph: {
      type: "website",
      locale: locale === "en" ? "en_US" : "pt_BR",
      url,
      siteName: title,
      title: `${title} — ${locale === "en" ? "Software, data and automation" : "Software, dados e automação"}`,
      description,
    },
    twitter: {
      card: "summary_large_image",
    },
    robots: process.env.RINO_HOMOLOGACAO === "1" ? { index: false, follow: false } : {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
      },
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#06151e",
  colorScheme: "dark light",
  width: "device-width",
  initialScale: 1,
};

export default async function RootShell({
  children, locale,
}: {
  children: React.ReactNode; locale: Locale;
}) {
  const settings = await sanityFetch<SiteSettings>({
    query: siteSettingsQuery,
    tags: ["settings"],
  });

  const gtmId = process.env.RINO_HOMOLOGACAO === "1" ? undefined : settings?.gtmId;

  return (
    <html lang={locale === "en" ? "en" : "pt-BR"} data-theme="dark" className={fontVariables} suppressHydrationWarning>
      <body>
        {/* O tema escuro é o padrão. O claro só entra para quem o escolheu no botão. */}
        <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("rino-theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}` }} />
        <OrganizationJsonLd
          siteTitle={settings?.siteTitle}
          siteUrl={settings?.siteUrl}
          logoUrl={settings?.logo?.asset?.url}
          email={settings?.contact?.email}
          city={settings?.contact?.city}
          social={settings?.social}
        />
        <WebSiteJsonLd
          siteTitle={settings?.siteTitle}
          siteUrl={settings?.siteUrl}
          siteDescription={translate(commercialDescription, locale)}
        />
        {children}
        {gtmId ? <GoogleTagManager gtmId={gtmId} /> : null}
      </body>
    </html>
  );
}
