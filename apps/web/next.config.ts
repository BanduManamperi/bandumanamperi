import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "192.168.2.240",
    "127.0.0.1",
    "*.trycloudflare.com",
  ],
  transpilePackages: [
    "@bandumanamperi/ui",
    "@bandumanamperi/supabase",
    "@bandumanamperi/types",
  ],

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'storage.bunnycdn.com',
      },
      {
        protocol: 'https',
        hostname: 'djqvnmqvmstckuafclrq.supabase.co',
      },
    ],
  },
};

export default nextConfig;
