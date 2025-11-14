import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'picsum.photos' },
      // mock upload fallback used on the server side in mock adapter
      { protocol: 'https', hostname: 'example.test' },
    ],
  },
};

export default nextConfig;
