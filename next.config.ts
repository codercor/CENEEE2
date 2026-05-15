import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    if (!process.env.LOCAL_PYTHON_API_URL) {
      return [];
    }

    return [
      {
        source: "/api/:path*",
        destination: `${process.env.LOCAL_PYTHON_API_URL}/api/:path*`
      }
    ];
  }
};

export default nextConfig;
