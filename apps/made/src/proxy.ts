import type { NextFetchEvent, NextRequest } from "next/server";

import { classifyAiVisit, recordAiVisit } from "@rattle/catalogue/ai-traffic";

// Counts AI-engine referrals and AI crawler requests
// (packages/catalogue/src/ai-traffic.ts). The count runs after the response, so
// a slow or failing cache or database never delays or breaks a page.
export function proxy(request: NextRequest, event: NextFetchEvent) {
  const visit = classifyAiVisit(request, "madewithrattle.com");

  if (visit) {
    event.waitUntil(recordAiVisit(visit).catch((error) => console.error("ai_visits count failed", error)));
  }
}

// Next.js reads the matcher as literal text at build time, so the three entries
// repeat the page paths (assets, seals, badges and generated images are left out) and
// spell out the crawler and referrer names from ai-traffic.ts. Only requests
// that may be counted reach the proxy; client navigations and prefetches never do.
export const config = {
  matcher: [
    {
      source: "/((?!_next/|media/|seal/|badge/|icon|.*opengraph-image).*)",
      has: [
        {
          type: "header",
          key: "user-agent",
          value: ".*(?:OAI-SearchBot|ChatGPT-User|PerplexityBot|Perplexity-User|Claude-SearchBot|Claude-User|ClaudeBot|bingbot|Googlebot).*",
        },
      ],
      missing: [
        { type: "header", key: "rsc" },
        { type: "header", key: "next-router-prefetch" },
      ],
    },
    {
      source: "/((?!_next/|media/|seal/|badge/|icon|.*opengraph-image).*)",
      has: [
        {
          type: "header",
          key: "referer",
          value: "https?://(?:[^/]*\\.)?(?:chatgpt\\.com|chat\\.openai\\.com|perplexity\\.ai|gemini\\.google\\.com|copilot\\.microsoft\\.com|claude\\.ai)(?:[/:?#].*)?",
        },
      ],
      missing: [
        { type: "header", key: "rsc" },
        { type: "header", key: "next-router-prefetch" },
      ],
    },
    {
      source: "/((?!_next/|media/|seal/|badge/|icon|.*opengraph-image).*)",
      has: [{ type: "query", key: "utm_source", value: "(?:chatgpt\\.com|openai)" }],
      missing: [
        { type: "header", key: "rsc" },
        { type: "header", key: "next-router-prefetch" },
      ],
    },
  ],
};
