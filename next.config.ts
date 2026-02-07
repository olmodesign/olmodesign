import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Modo standalone para Docker (optimiza el bundle)
  output: "standalone",
};

export default nextConfig;
