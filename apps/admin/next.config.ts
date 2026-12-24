import type { NextConfig } from "next";
import { BASE_PATH } from "./src/lib/basePath";

const nextConfig: NextConfig = {
  // Mounted at /admin on the public domain; Vercel passes the prefix through unchanged.
  basePath: BASE_PATH,
  transpilePackages: ["@nesturelabs/content", "@nesturelabs/db", "@nesturelabs/ui"],
  reactStrictMode: true,
  experimental: {
    // Image uploads go through a server action; the 1 MB default is smaller than the 5 MB image limit.
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;
