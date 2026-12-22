import { hasEnglishPage, localizedPath } from "./i18n/routes";
import type { Metadata } from "next";

export const commercialDescription = "Software sob medida, dados e automação para empresas. Conectamos sistemas, organizamos informações e automatizamos tarefas repetitivas.";

export const shareImage = { url: "/og/rino.png", width: 1200, height: 630, alt: "Rino: software sob medida, dados e automação" };

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  image?: { asset?: { url?: string }; alt?: string };
  noIndex?: boolean;
  type?: "website" | "article";
}

export function pageMetadata({ title, description, path, image, noIndex, type = "website" }: PageMetadataInput): Metadata {
  const images = image?.asset?.url ? [{ url: image.asset.url, alt: image.alt ?? title }] : [shareImage];
  return {
    title,
    description,
    alternates: { canonical: path, ...(hasEnglishPage(path) ? {languages:{"pt-BR":path,en:localizedPath(path,"en"),"x-default":path}} : {}) },
    openGraph: { title, description, url: path, siteName: "Rino", locale: "pt_BR", type, images },
    twitter: { title, description, card: "summary_large_image", images },
    // Não sobrescrever a proteção noindex herdada pela prévia local.
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}
