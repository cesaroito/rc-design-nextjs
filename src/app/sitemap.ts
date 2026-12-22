import type { MetadataRoute } from "next";
import { hasEnglishPage, localizedPath, pagePaths } from "@/lib/i18n/routes";
import { sanityFetch } from "@/lib/sanity/fetch";
import { projectSitemapQuery } from "@/lib/sanity/queries";
import { siteOrigin } from "@/lib/site";

interface ProjectEntry {
  slug: string;
  updatedAt: string;
}

const absoluteUrl = (path: string) => (path === "/" ? siteOrigin : `${siteOrigin}${path}`);

// Gera uma entrada por idioma, com as mesmas alternativas nas duas.
function localizedEntries(path: string, lastModified?: string): MetadataRoute.Sitemap {
  const portuguese = absoluteUrl(path);
  if (!hasEnglishPage(path)) return [{ url: portuguese, lastModified }];

  const english = absoluteUrl(localizedPath(path, "en"));
  const alternates = { languages: { "pt-BR": portuguese, en: english, "x-default": portuguese } };
  return [portuguese, english].map((url) => ({ url, lastModified, alternates }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await sanityFetch<ProjectEntry[]>({ query: projectSitemapQuery, tags: ["projects"] });

  return [
    ...pagePaths.flatMap((path) => localizedEntries(path)),
    ...(projects ?? []).flatMap(({ slug, updatedAt }) => localizedEntries(`/projetos/${slug}`, updatedAt)),
  ];
}
