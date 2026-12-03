/** @type {import('next-sitemap').IConfig} */
const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;


const languageRoutes = {"/":"/en", "/blog":"/en/blog", "/servicos":"/en/services", "/produtos":"/en/products", "/projetos":"/en/work", "/sobre":"/en/about", "/contato":"/en/contact", "/privacidade":"/en/privacy", "/termos":"/en/terms"};
for (const slug of ["arcadepulse","cuidodevoce","deolhoemvoce","block-surge","moon-tracking"]) languageRoutes["/projetos/"+slug]="/en/work/"+slug;

module.exports = {
  transform: async (config, path) => {
    if (path.startsWith("/studio") || path.startsWith("/api")) return null;
    const pair = Object.entries(languageRoutes).find(([pt,en]) => pt===path || en===path);
    return {loc:path,changefreq:config.changefreq,priority:path==="/"||path==="/en"?1:0.7,lastmod:new Date().toISOString(),...(pair?{alternateRefs:[{href:config.siteUrl+pair[0],hreflang:"pt-BR"},{href:config.siteUrl+pair[1],hreflang:"en"},{href:config.siteUrl+pair[0],hreflang:"x-default"}]}:{})};
  },
  siteUrl: configuredUrl?.startsWith("http://localhost")
    ? "https://rcdesign.com.br"
    : configuredUrl || "https://rcdesign.com.br",
  generateRobotsTxt: true,
  generateIndexSitemap: false,
  changefreq: "weekly",
  priority: 0.7,
  exclude: ["/studio", "/studio/*", "/api/*", "/blog/*", "/en/blog/*", "/blog-sitemap.xml"],
  additionalPaths: async (config) => [
    ...await Promise.all(Object.values(languageRoutes).map(path => config.transform(config,path))),
    await config.transform(config, "/"),
    await config.transform(config, "/servicos"),
    await config.transform(config, "/projetos"),
    await config.transform(config, "/projetos/block-surge"),
    await config.transform(config, "/projetos/moon-tracking"),
    await config.transform(config, "/produtos"),
    await config.transform(config, "/sobre"),
    await config.transform(config, "/blog"),
    await config.transform(config, "/contato"),
    await config.transform(config, "/privacidade"),
    await config.transform(config, "/termos"),
  ],
  robotsTxtOptions: {
    additionalSitemaps: ["https://rcdesign.com.br/blog-sitemap.xml"],
    policies: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/studio", "/api"],
      },
    ],
  },
};
