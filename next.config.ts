import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "inzoqaexmgtkwzkayqhb.supabase.co" },
      { protocol: "https", hostname: "*.wordpress.com" },
      { protocol: "https", hostname: "cms.handyflow.ro" },
    ],
  },
};

export default nextConfig;
