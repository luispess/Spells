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
        destination: "/blog/index.html",
      },
      {
        source: "/blog/:path*",
        destination: "/blog/:path*",
      },
    ];
  },
};

export default nextConfig;
