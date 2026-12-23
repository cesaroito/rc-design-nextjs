export type Locale = "pt" | "en";
export type LocaleProps = { locale?: Locale };
const routes: Record<string, string> = { "/": "/en", "/blog": "/en/blog", "/labs": "/en/labs", "/labs/populacao": "/en/labs/population", "/labs/emendas": "/en/labs/amendments", "/servicos": "/en/services", "/projetos": "/en/work", "/produtos": "/en/products", "/sobre": "/en/about", "/contato": "/en/contact", "/privacidade": "/en/privacy", "/termos": "/en/terms" };
export const pagePaths = Object.keys(routes);
export function localizedPath(href: string, locale: Locale): string {
  let value = href;
  if (/^https:\/\/(www\.)?rcdesign\.com\.br(?:\/|$)/.test(value)) { const u = new URL(value); value = u.pathname + u.search + u.hash; }
  if (!value.startsWith("/") || value.startsWith("//")) return href;
  const match = value.match(/^([^?#]*)(.*)$/)!;
  let path = match[1]; const suffix = match[2];
  if (path.startsWith("/en/blog/")) path = path.replace("/en/blog/", "/blog/");
  else if (path.startsWith("/en/work/")) path = path.replace("/en/work/", "/projetos/");
  else path = Object.entries(routes).find(([, en]) => en === path)?.[0] ?? path;
  if (locale === "pt") return path + suffix;
  if (path.startsWith("/blog/")) return "/en" + path + suffix;
  if (path.startsWith("/projetos/")) return path.replace("/projetos/", "/en/work/") + suffix;
  return (routes[path] ?? path) + suffix;
}
export const englishCaseSlugs = ["arcadepulse", "cuidodevoce", "deolhoemvoce", "block-surge", "moon-tracking", "area-comunicacao", "volpe-capital"];
export function hasEnglishPage(path: string) { return !!routes[path] || path.startsWith("/blog/") || englishCaseSlugs.some(slug => path === `/projetos/${slug}`); }
