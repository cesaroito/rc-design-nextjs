import { hasEnglishPage, localizedPath } from "./i18n/routes";
import type { Metadata } from "next";

export const commercialDescription = "Software sob medida, dados e automação para empresas. Conectamos sistemas, organizamos informações e automatizamos tarefas repetitivas.";

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  image?: { asset?: { url?: string }; alt?: string };
  noIndex?: boolean;
  type?: "website" | "article";
}

export function pageMetadata({ title, description, path, image, noIndex, type = "website" }: PageMetadataInput): Metadata {
  const images = image?.asset?.url ? [{ url: image.asset.url, alt: image.alt ?? title }] : undefined;
  return {
    title,
    description,
    alternates: { canonical: path, ...(hasEnglishPage(path) ? {languages:{"pt-BR":path,en:localizedPath(path,"en"),"x-default":path}} : {}) },
    openGraph: { title, description, url: path, siteName: "Rino", locale: "pt_BR", type, ...(images ? { images } : {}) },
    twitter: { title, description, card: images ? "summary_large_image" : "summary", ...(images ? { images } : {}) },
    // Não sobrescrever a proteção noindex herdada pela prévia local.
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}
