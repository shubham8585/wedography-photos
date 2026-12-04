import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Allow Three.js GLB models from public folder
  webpack(config) {
    config.module.rules.push({ test: /\.(glb|gltf)$/, type: "asset/resource" })
    return config
  },
};

export default nextConfig;
