import type { NextConfig } from "next";

// Origem do backend (sem /api): as imagens enviadas ficam em <backend>/uploads/*
const API_ORIGIN = (process.env.API_URL ?? "http://localhost:8080/api").replace(/\/api\/?$/, "");

const nextConfig: NextConfig = {
  cacheComponents: true,
  experimental: {
    // Upload de imagens passa por Server Action (o token fica no cookie httpOnly): até 5 MB + folga
    serverActions: { bodySizeLimit: "6mb" },
  },
  // /uploads/* é servido pelo backend; pelo mesmo domínio do site, sem CORS nem config de imagens
  async rewrites() {
    return [{ source: "/uploads/:path*", destination: `${API_ORIGIN}/uploads/:path*` }];
  },
  partialPrefetching: true,
  reactCompiler: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" }, // impede o site de ser embutido (clickjacking)
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
