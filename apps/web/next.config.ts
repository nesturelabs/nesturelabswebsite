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
