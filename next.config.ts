import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Content is read from the EAZ API at request time, so the site is served by
  // Next rather than exported as static HTML — publishing is immediate.
  trailingSlash: true,
  images: {
    // Exported sites are served without an image optimisation server.
    unoptimized: true,
  },
};

export default nextConfig;
