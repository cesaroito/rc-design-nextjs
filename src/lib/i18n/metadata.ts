import type { Metadata } from "next";
import { shareImage } from "@/lib/page-metadata";
import { translateData } from "./translate";
import { hasEnglishPage, localizedPath, type Locale } from "./routes";

const englishShareImage = "/og/rino-en.png";

// Troca a imagem padrão de compartilhamento pela versão em inglês e preserva as imagens do CMS.
function localizeShareImage<T>(images: T): T {
  if (!Array.isArray(images)) return images;
  return images.map((image) => (image?.url === shareImage.url ? { ...image, url: englishShareImage } : image)) as T;
}

export function localizedMetadata(metadata: Metadata, path: string, locale: Locale): Metadata {
  const translated = translateData(metadata, locale);
  const canonical = localizedPath(path, locale);
  const localizeImages = locale === "en" ? localizeShareImage : <T,>(images: T) => images;

  return {
    ...translated,
    alternates: {
      canonical,
      ...(hasEnglishPage(path)
        ? { languages: { "pt-BR": path, en: localizedPath(path, "en"), "x-default": path } }
        : {}),
    },
    openGraph: {
      ...translated.openGraph,
      images: localizeImages(translated.openGraph?.images),
      url: canonical,
      locale: locale === "en" ? "en_US" : "pt_BR",
    },
    twitter: { ...translated.twitter, images: localizeImages(translated.twitter?.images) },
  };
}
