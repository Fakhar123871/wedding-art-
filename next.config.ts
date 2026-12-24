import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  devIndicators: false,
  /**
   * The designs gallery now lives on the landing page. /signature keeps
   * working by redirecting there; /signature/[id] is a separate route and
   * is unaffected.
   */
  async redirects() {
    return [
      { source: "/signature", destination: "/", permanent: false },
      { source: "/services", destination: "/", permanent: false },
      { source: "/how-it-works", destination: "/", permanent: false },
      { source: "/pricing", destination: "/", permanent: false },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
