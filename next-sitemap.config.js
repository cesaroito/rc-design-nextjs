/** @type {import('next-sitemap').IConfig} */
const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;

module.exports = {
  siteUrl: configuredUrl?.startsWith("http://localhost")
    ? "https://rcdesign.com.br"
    : configuredUrl || "https://rcdesign.com.br",
  generateRobotsTxt: true,
  generateIndexSitemap: false,
  changefreq: "weekly",
  priority: 0.7,
  exclude: ["/studio", "/studio/*", "/api/*"],
  additionalPaths: async (config) => [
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
    policies: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/studio", "/api"],
      },
    ],
  },
};
