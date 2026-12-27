import type { MetadataRoute } from "next";

import { blogPages } from "@rattle/catalogue/blog";
import { MADE_URL } from "@rattle/catalogue/sites";
import { KINDS } from "@rattle/catalogue/types";
import { PRIVACY_UPDATED } from "@rattle/catalogue/privacy";

import { GUIDES, GUIDES_CHECKED } from "@/guides";
import { catalogue } from "@/lib/catalogue";
import { changedOn } from "@/lib/changed";
import { PATHS, PATHS_CHECKED } from "@/lib/first-proof";

export const revalidate = false;

// Only the confirmed datasheets changed by each release, not their catalogue records.
const templateChanged = new Map([
  // Revised benchmark comparisons.
  ["ray-tracer", "2026-12-21"],
  ["zlib", "2026-12-21"],
  // Command sources broadened from the README to the project's documents.
  ["agent-skills", "2026-12-26"],
  ["apple-arm64", "2026-12-26"],
  ["compiler", "2026-12-26"],
  ["exprc", "2026-12-26"],
  ["grh", "2026-12-26"],
  ["jiayaoqijia-rattle-arm", "2026-12-26"],
  ["linux-on-model", "2026-12-26"],
  ["programs-on-model", "2026-12-26"],
  ["rattle-candles", "2026-12-26"],
  ["rattle-finance", "2026-12-26"],
  ["rattle-orderbook", "2026-12-26"],
  ["x86-demo", "2026-12-26"],
]);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects, meta } = await catalogue();

  return [
    { url: MADE_URL, lastModified: meta.refreshedAt, changeFrequency: "weekly", priority: 1 },
    { url: `${MADE_URL}/rattle`, lastModified: GUIDES_CHECKED, changeFrequency: "weekly", priority: 0.9 },
    ...GUIDES.map((guide) => ({
      url: `${MADE_URL}/rattle/${guide.slug}`,
      lastModified: guide.checked,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...KINDS.map((kind) => ({
      url: `${MADE_URL}/kind/${kind}`,
      lastModified: projects.filter((entry) => entry.kind === kind).map(changedOn).toSorted().at(-1),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...["/first-proof", ...PATHS.map((path) => `/first-proof/${path.slug}`)].map((page) => ({
      url: `${MADE_URL}${page}`,
      lastModified: PATHS_CHECKED,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...blogPages(MADE_URL),
    { url: `${MADE_URL}/privacy`, lastModified: PRIVACY_UPDATED, changeFrequency: "yearly", priority: 0.2 },
    ...projects.map((entry) => ({
      url: `${MADE_URL}/p/${entry.slug}`,
      lastModified: [changedOn(entry), templateChanged.get(entry.slug) ?? ""].toSorted().at(-1),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
