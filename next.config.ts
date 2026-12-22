import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,

  // Só em desenvolvimento: permite testar em celulares da mesma rede Wi-Fi
  allowedDevOrigins: ["192.168.*.*"],

  // Só o projeto da Rino no CDN do Sanity pode passar pelo otimizador
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/images/62ovrvlr/**",
      },
    ],
    formats: ["image/avif", "image/webp"],
  },

  // Headers de segurança
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          ...(process.env.RINO_HOMOLOGACAO === "1"
            ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]
            : []),
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },

  // Redireciona www para apex
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.rcdesign.com.br" }],
        destination: "https://rcdesign.com.br/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
