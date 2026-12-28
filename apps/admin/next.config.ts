import type { NextConfig } from "next";
import { BASE_PATH } from "./src/lib/basePath";
import { securityHeaders } from "../../packages/content/src/securityHeaders";

const nextConfig: NextConfig = {
  // Mounted at /admin on the public domain; Vercel passes the prefix through unchanged.
  basePath: BASE_PATH,
  transpilePackages: ["@nesturelabs/content", "@nesturelabs/db", "@nesturelabs/ui"],
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders(process.env.NODE_ENV !== "production") }];
  },
  experimental: {
    // Image uploads go through a server action; the 1 MB default is smaller than the 5 MB image limit.
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;
