import type { NextConfig } from "next";

import { securityHeaders } from "@rattle/catalogue/security-headers";

const config: NextConfig = {
  transpilePackages: ["@rattle/catalogue"],
  images: { unoptimized: true },
  // Every layout asks whether the blog has an article, also when a page is rendered again after the build.
  outputFileTracingIncludes: { "/**": ["./content/blog/*.md"] },
  poweredByHeader: false,
  headers: async () => securityHeaders(),
  // The production vercel.app address serves the same pages as the apex, so it
  // redirects there to keep one canonical host. Matching that exact host leaves
  // preview deployments and localhost alone.
  redirects: async () => [
    {
      source: "/:path*",
      has: [{ type: "host", value: "madewithrattle\\.vercel\\.app" }],
      destination: "https://madewithrattle.com/:path*",
      permanent: true,
    },
  ],
};

export default config;
