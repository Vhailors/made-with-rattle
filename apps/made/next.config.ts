import { resolve } from "node:path";

import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from "next/constants";

import { prepareBlog } from "@rattle/catalogue/blog-release";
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

export default function configure(phase: string) {
  // Only cleared articles may be in the folder when Next.js looks for pages.
  if (phase === PHASE_PRODUCTION_BUILD || phase === PHASE_DEVELOPMENT_SERVER) prepareBlog(resolve("../.."), "madewithrattle");

  return config;
}
