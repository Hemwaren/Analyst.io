import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Excalidraw ships untranspiled ESM and CSS; let Next compile it.
  transpilePackages: ["@excalidraw/excalidraw", "@excalidraw/mermaid-to-excalidraw"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
