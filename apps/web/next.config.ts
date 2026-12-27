import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@nesturelabs/content", "@nesturelabs/db", "@nesturelabs/ui"],
  reactStrictMode: true,
  images: {
    remotePatterns: [
      // Supabase Storage public files only: "**" let anyone use the optimiser as a proxy for any image on
      // the web. Must match canOptimize() in src/lib/images.ts.
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
    ],
  },
  // English keeps its clean URLs: they are served by app/[lang] as /en/..., and Sinhala is /si/....
  // Returned as a plain list, these run after real files and /api, so those are never rewritten.
  async rewrites() {
    return [
      { source: "/", destination: "/en" },
      { source: "/:path((?!si(?:/|$)|en(?:/|$)).*)", destination: "/en/:path" },
    ];
  },
  async redirects() {
    return [
      { source: "/en", destination: "/", permanent: true },
      { source: "/en/:path*", destination: "/:path*", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
