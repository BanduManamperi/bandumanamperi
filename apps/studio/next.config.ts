import type { NextConfig } from "next";

const OPTIMISED_IMAGE_TTL_SECONDS = 31 * 24 * 60 * 60;

const nextConfig: NextConfig = {
  transpilePackages: ["@bandumanamperi/types"],
  images: {
    minimumCacheTTL: OPTIMISED_IMAGE_TTL_SECONDS,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "storage.bunnycdn.com",
      },
      {
        protocol: "https",
        hostname: "djqvnmqvmstckuafclrq.supabase.co",
      },
    ],
  },
};

export default nextConfig;
