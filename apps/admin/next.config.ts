import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@nesturelabs/content", "@nesturelabs/db", "@nesturelabs/ui"],
  reactStrictMode: true,
  experimental: {
    // Image uploads go through a server action; the 1 MB default is smaller than the 5 MB image limit.
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;
