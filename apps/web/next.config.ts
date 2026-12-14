import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  eslint: {
    ignoreDuringBuilds: true,
  },
  async rewrites() {
    return [
      {
        source: "/blog",
        destination: "/blog.html",
      },
    ];
  },
};

export default nextConfig;
