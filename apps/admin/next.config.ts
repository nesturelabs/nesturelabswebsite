import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@nesturelabs/content", "@nesturelabs/db", "@nesturelabs/ui"],
  reactStrictMode: true,
};

export default nextConfig;
