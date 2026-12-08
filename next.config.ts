import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Our pages read the database and the login cookie on every request,
  // so we do not use Cache Components (which want everything dynamic wrapped in Suspense).
  cacheComponents: false,
  // Serve the images in /public as they are (no image optimizer), so they never fail to load.
  images: { unoptimized: true },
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
